import { fetcher } from '@/api/Fetcher';
import { MarkNoShowPayload } from '@/features/customer-flags/types';
import { VenueResponse } from '@/features/venue/types';
import {
  CreateStaffBookingPayload,
  ManageBookingItemResponse,
  ManageCancelBookingPayload,
  ManageVenueScheduleResponse,
} from '../types';

export const operationsCalendarApi = {
  listManageableVenues: () =>
    fetcher<VenueResponse[]>({
      url: '/manage/venues',
      method: 'GET',
    }),

  getDailySchedule: (
    venueId: string,
    date: string,
    includeCancelled = false,
  ) =>
    fetcher<ManageVenueScheduleResponse>({
      url: `/manage/venues/${venueId}/schedule`,
      method: 'GET',
      params: { date, includeCancelled },
    }),

  createStaffBooking: (
    venueId: string,
    payload: CreateStaffBookingPayload,
  ) =>
    fetcher<ManageBookingItemResponse>({
      url: `/manage/venues/${venueId}/bookings`,
      method: 'POST',
      data: payload,
    }),

  lookupByCode: (code: string) =>
    fetcher<ManageBookingItemResponse>({
      url: '/manage/bookings/lookup',
      method: 'GET',
      params: { code: code.trim() },
    }),

  checkInById: (bookingId: string) =>
    fetcher<ManageBookingItemResponse>({
      url: `/manage/bookings/${bookingId}/check-in`,
      method: 'POST',
    }),

  checkInByCode: (code: string) =>
    fetcher<ManageBookingItemResponse>({
      url: '/manage/bookings/check-in-by-code',
      method: 'POST',
      data: { code: code.trim() },
    }),

  completeBooking: (bookingId: string) =>
    fetcher<ManageBookingItemResponse>({
      url: `/manage/bookings/${bookingId}/complete`,
      method: 'POST',
    }),

  cancelBooking: (
    bookingId: string,
    payload?: ManageCancelBookingPayload,
  ) =>
    fetcher<ManageBookingItemResponse>({
      url: `/manage/bookings/${bookingId}/cancel`,
      method: 'POST',
      data: payload?.reason?.trim() ? { reason: payload.reason.trim() } : {},
    }),

  markNoShow: (bookingId: string, payload?: MarkNoShowPayload) =>
    fetcher<ManageBookingItemResponse>({
      url: `/manage/bookings/${encodeURIComponent(bookingId)}/no-show`,
      method: 'POST',
      data: payload ?? {},
    }),
};
