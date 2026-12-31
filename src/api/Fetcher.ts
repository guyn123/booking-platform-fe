import axios, {
  AxiosError,
  AxiosHeaders,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from 'axios';
import Config from '@/config';
import { useTokenStore } from '@/stores/tokenStore';
import { ApiResponse, AuthSessionResponse } from '@/types/common';

export class ApiError extends Error {
  readonly code: string;

  readonly status: number;

  readonly fieldErrors?: Record<string, string>;

  constructor(
    message: string,
    code = 'UNKNOWN_ERROR',
    status = 0,
    fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export interface FetcherOptions {
  withAuth?: boolean;
  skipAuthRefresh?: boolean;
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  hasRetried?: boolean;
  withAuth?: boolean;
  skipAuthRefresh?: boolean;
}

const AUTH_NO_REFRESH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email',
  '/auth/resend-verification-otp',
];

const isNoRefreshEndpoint = (url?: string): boolean => {
  if (!url) return false;
  return AUTH_NO_REFRESH_PATHS.some(path => url.includes(path));
};

const extractFieldErrors = (data: unknown): Record<string, string> | undefined => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return undefined;
  }
  const entries = Object.entries(data as Record<string, unknown>).filter(
    ([, value]) => typeof value === 'string',
  );
  if (entries.length === 0) {
    return undefined;
  }
  return Object.fromEntries(entries) as Record<string, string>;
};

const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) {
    return error;
  }
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiResponse<unknown>>;
    const status = axiosError.response?.status ?? 0;
    const payload = axiosError.response?.data;

    if (payload && typeof payload === 'object') {
      const message =
        typeof payload.message === 'string' && payload.message.trim().length > 0
          ? payload.message
          : 'Không thể xử lý yêu cầu. Vui lòng thử lại.';
      const code =
        typeof payload.code === 'string' ? payload.code : 'REQUEST_FAILED';
      const fieldErrors =
        code === 'VALIDATION_ERROR'
          ? extractFieldErrors(payload.data)
          : undefined;
      return new ApiError(message, code, status, fieldErrors);
    }

    if (axiosError.code === 'ECONNABORTED') {
      return new ApiError(
        'Kết nối tới máy chủ quá thời gian chờ. Vui lòng thử lại.',
        'TIMEOUT',
        status,
      );
    }

    return new ApiError(
      'Không thể kết nối tới máy chủ. Vui lòng kiểm tra Backend trên localhost.',
      'NETWORK_ERROR',
      status,
    );
  }

  return new ApiError(
    error instanceof Error ? error.message : 'Đã xảy ra lỗi không xác định.',
    'UNKNOWN_ERROR',
    0,
  );
};

const clearSessionAndRedirectToLogin = (): void => {
  useTokenStore.getState().logoutUser();
  if (typeof window === 'undefined') {
    return;
  }
  const currentPath = window.location.pathname;
  if (
    currentPath !== Config.PATHNAME.LOGIN &&
    currentPath !== Config.PATHNAME.REGISTER
  ) {
    window.location.assign(Config.PATHNAME.LOGIN);
  }
};

const refreshClient = axios.create({
  baseURL: Config.NETWORK_CONFIG.API_BASE_URL,
  timeout: Config.NETWORK_CONFIG.TIMEOUT,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let inFlightRefreshPromise: Promise<AuthSessionResponse> | null = null;

const refreshSessionOnce = async (): Promise<AuthSessionResponse> => {
  if (inFlightRefreshPromise) {
    return inFlightRefreshPromise;
  }

  const refreshToken = useTokenStore.getState().refreshToken;
  if (!refreshToken) {
    throw new ApiError('Phiên đăng nhập đã hết hạn.', 'REFRESH_TOKEN_MISSING', 401);
  }

  inFlightRefreshPromise = refreshClient
    .post<ApiResponse<AuthSessionResponse>>('/auth/refresh', { refreshToken })
    .then(response => {
      const payload = response.data;
      if (!payload?.success || !payload.data?.accessToken) {
        throw new ApiError(
          payload?.message || 'Không thể làm mới phiên đăng nhập.',
          payload?.code || 'REFRESH_FAILED',
          response.status,
        );
      }
      useTokenStore.getState().setSession(payload.data);
      return payload.data;
    })
    .finally(() => {
      inFlightRefreshPromise = null;
    });

  return inFlightRefreshPromise;
};

export const apiClient = axios.create({
  baseURL: Config.NETWORK_CONFIG.API_BASE_URL,
  timeout: Config.NETWORK_CONFIG.TIMEOUT,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(config => {
  const retryableConfig = config as RetryableRequestConfig;
  const headers = AxiosHeaders.from(config.headers);

  if (config.data instanceof FormData) {
    headers.delete('Content-Type');
  }

  if (retryableConfig.withAuth !== false) {
    const accessToken = useTokenStore.getState().accessToken;
    if (accessToken) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }
  }

  config.headers = headers;
  return config;
});

apiClient.interceptors.response.use(
  response => response,
  async (error: AxiosError<ApiResponse<unknown>>) => {
    const originalConfig = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;

    const shouldAttemptRefresh =
      status === 401 &&
      Boolean(originalConfig) &&
      !originalConfig?.hasRetried &&
      originalConfig?.withAuth !== false &&
      !originalConfig?.skipAuthRefresh &&
      !isNoRefreshEndpoint(originalConfig?.url);

    if (!shouldAttemptRefresh || !originalConfig) {
      return Promise.reject(toApiError(error));
    }

    originalConfig.hasRetried = true;

    try {
      const refreshed = await refreshSessionOnce();
      const headers = AxiosHeaders.from(originalConfig.headers);
      headers.set('Authorization', `Bearer ${refreshed.accessToken}`);
      originalConfig.headers = headers;
      return apiClient.request(originalConfig);
    } catch (refreshError) {
      clearSessionAndRedirectToLogin();
      return Promise.reject(toApiError(refreshError));
    }
  },
);

export async function fetcher<T>(
  config: AxiosRequestConfig,
  options: FetcherOptions = {},
): Promise<T> {
  const requestConfig: AxiosRequestConfig & {
    withAuth?: boolean;
    skipAuthRefresh?: boolean;
  } = {
    ...config,
    withAuth: options.withAuth ?? true,
    skipAuthRefresh: options.skipAuthRefresh ?? false,
  };

  try {
    const response = await apiClient.request<ApiResponse<T>>(requestConfig);
    const payload = response.data;
    if (!payload?.success) {
      throw new ApiError(
        payload?.message || 'Yêu cầu thất bại.',
        payload?.code || 'REQUEST_FAILED',
        response.status,
      );
    }
    return payload.data as T;
  } catch (error) {
    throw toApiError(error);
  }
}
