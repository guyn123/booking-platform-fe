import { cache } from 'react';
import Config from '@/config';
import { ApiResponse } from '@/types/common';
import {
  PublicBookingDetailResponse,
  PublicVenueDetailResponse,
  VenueAvailabilityResponse,
} from '../types';

export type ServerFetchResult<T> =
  | { status: 'ok'; data: T }
  | { status: 'not_found' }
  | { status: 'error'; message: string };

async function fetchPublicJson<T>(
  path: string,
): Promise<ServerFetchResult<T>> {
  const url = `${Config.NETWORK_CONFIG.API_BASE_URL}${path}`;
  try {
    const response = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
      },
    });

    if (response.status === 404) {
      return { status: 'not_found' };
    }

    const payload = (await response.json().catch(() => null)) as
      | ApiResponse<T>
      | null;

    if (!response.ok || !payload?.success || !payload.data) {
      return {
        status: 'error',
        message:
          payload?.message ||
          'Không thể tải thông tin cơ sở từ máy chủ lúc này.',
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

export const fetchPublicVenueDetailServer = cache(
  (slug: string): Promise<ServerFetchResult<PublicVenueDetailResponse>> =>
    fetchPublicJson<PublicVenueDetailResponse>(
      `/public/venues/${encodeURIComponent(slug)}`,
    ),
);

export function fetchPublicVenueAvailabilityServer(
  slug: string,
  date: string,
): Promise<ServerFetchResult<VenueAvailabilityResponse>> {
  const query = new URLSearchParams({ date }).toString();
  return fetchPublicJson<VenueAvailabilityResponse>(
    `/public/venues/${encodeURIComponent(slug)}/availability?${query}`,
  );
}

export const fetchPublicBookingByManageTokenServer = cache(
  (
    manageToken: string,
  ): Promise<ServerFetchResult<PublicBookingDetailResponse>> =>
    fetchPublicJson<PublicBookingDetailResponse>(
      `/public/bookings/manage/${encodeURIComponent(manageToken)}`,
    ),
);
