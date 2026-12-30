import Config from '@/config';
import { ApiResponse } from '@/types/common';
import {
  DiscoverySearchParams,
  PublicSearchFiltersResponse,
  PublicVenueSearchResponse,
} from '../types';
import { buildDiscoveryQueryRecord } from '../utils/discoveryHelpers';

export type DiscoveryServerResult<T> =
  | { status: 'ok'; data: T }
  | { status: 'error'; message: string };

async function fetchPublicSearchJson<T>(
  path: string,
): Promise<DiscoveryServerResult<T>> {
  const url = `${Config.NETWORK_CONFIG.API_BASE_URL}${path}`;
  try {
    const response = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
      },
    });

    const payload = (await response.json().catch(() => null)) as
      | ApiResponse<T>
      | null;

    if (!response.ok || !payload?.success || !payload.data) {
      return {
        status: 'error',
        message:
          payload?.message ||
          'Không thể tải danh sách cơ sở từ máy chủ lúc này.',
      };
    }

    return { status: 'ok', data: payload.data };
  } catch {
    return {
      status: 'error',
      message:
        'Không thể kết nối tới máy chủ Backend. Vui lòng kiểm tra dịch vụ đang chạy trên localhost.',
    };
  }
}

export function fetchSearchFiltersServer(): Promise<
  DiscoveryServerResult<PublicSearchFiltersResponse>
> {
  return fetchPublicSearchJson<PublicSearchFiltersResponse>(
    '/public/search/filters',
  );
}

export function fetchSearchVenuesServer(
  params: DiscoverySearchParams,
): Promise<DiscoveryServerResult<PublicVenueSearchResponse>> {
  const queryRecord = buildDiscoveryQueryRecord(params);
  const qs = new URLSearchParams(queryRecord).toString();
  const path = qs ? `/public/search?${qs}` : '/public/search';
  return fetchPublicSearchJson<PublicVenueSearchResponse>(path);
}
