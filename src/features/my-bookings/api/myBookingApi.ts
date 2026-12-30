import { fetcher } from '@/api/Fetcher';
import {
  CustomerBookingDetailResponse,
  CustomerBookingListResponse,
  MyBookingTab,
} from '../types';

export const myBookingApi = {
  list: (params: {
    tab?: MyBookingTab;
    q?: string;
    page?: number;
    size?: number;
  }) => {
    const query: Record<string, string | number> = {
      tab: params.tab ?? 'all',
      page: params.page ?? 0,
      size: params.size ?? 10,
    };
    if (params.q && params.q.trim()) {
      query.q = params.q.trim();
    }
    return fetcher<CustomerBookingListResponse>({
      url: '/my/bookings',
      method: 'GET',
      params: query,
    });
  },

  getDetail: (bookingId: string) =>
    fetcher<CustomerBookingDetailResponse>({
      url: `/my/bookings/${encodeURIComponent(bookingId)}`,
      method: 'GET',
    }),

  cancel: (bookingId: string, reason?: string) =>
    fetcher<CustomerBookingDetailResponse>({
      url: `/my/bookings/${encodeURIComponent(bookingId)}/cancel`,
      method: 'POST',
      data: reason?.trim() ? { reason: reason.trim() } : {},
    }),
};
