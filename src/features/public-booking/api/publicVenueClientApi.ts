import { fetcher } from '@/api/Fetcher';
import {
  BookingConfirmResponse,
  BookingHoldResponse,
  ConfirmBookingPayload,
  CreateBookingHoldPayload,
  PublicBookingDetailResponse,
  PublicPriceQuoteRequest,
  PublicPriceQuoteResponse,
  VenueAvailabilityResponse,
} from '../types';

const PUBLIC_FETCH_OPTIONS = {
  withAuth: false,
  skipAuthRefresh: true,
};

// Sends Bearer token when user is logged in, but avoids forced redirect for guests
const OPTIONAL_AUTH_PUBLIC_OPTIONS = {
  withAuth: true,
  skipAuthRefresh: true,
};

export const publicVenueClientApi = {
  getAvailability: (
    slug: string,
    params: {
      date: string;
      resourceTypeId?: string;
      resourceId?: string;
    },
  ) =>
    fetcher<VenueAvailabilityResponse>(
      {
        url: `/public/venues/${encodeURIComponent(slug)}/availability`,
        method: 'GET',
        params,
      },
      PUBLIC_FETCH_OPTIONS,
    ),

  quotePrice: (slug: string, payload: PublicPriceQuoteRequest) =>
    fetcher<PublicPriceQuoteResponse>(
      {
        url: `/public/venues/${encodeURIComponent(slug)}/price-quote`,
        method: 'POST',
        data: payload,
      },
      PUBLIC_FETCH_OPTIONS,
    ),
};

export const publicBookingClientApi = {
  createHold: (payload: CreateBookingHoldPayload) =>
    fetcher<BookingHoldResponse>(
      {
        url: '/public/bookings/hold',
        method: 'POST',
        data: payload,
      },
      OPTIONAL_AUTH_PUBLIC_OPTIONS,
    ),

  confirmBooking: (bookingId: string, payload: ConfirmBookingPayload) =>
    fetcher<BookingConfirmResponse>(
      {
        url: `/public/bookings/${encodeURIComponent(bookingId)}/confirm`,
        method: 'POST',
        data: payload,
      },
      OPTIONAL_AUTH_PUBLIC_OPTIONS,
    ),

  claimConfirmedTicket: (bookingId: string, holdToken: string) =>
    fetcher<BookingConfirmResponse>(
      {
        url: `/public/bookings/${encodeURIComponent(bookingId)}/claim-ticket`,
        method: 'POST',
        data: { holdToken },
      },
      OPTIONAL_AUTH_PUBLIC_OPTIONS,
    ),

  releaseHold: (bookingId: string, holdToken: string) =>
    fetcher<null>(
      {
        url: `/public/bookings/${encodeURIComponent(bookingId)}/release`,
        method: 'POST',
        data: { holdToken },
      },
      OPTIONAL_AUTH_PUBLIC_OPTIONS,
    ),

  getByManageToken: (manageToken: string) =>
    fetcher<PublicBookingDetailResponse>(
      {
        url: `/public/bookings/manage/${encodeURIComponent(manageToken)}`,
        method: 'GET',
      },
      PUBLIC_FETCH_OPTIONS,
    ),

  cancelByManageToken: (manageToken: string, reason?: string) =>
    fetcher<PublicBookingDetailResponse>(
      {
        url: `/public/bookings/manage/${encodeURIComponent(manageToken)}/cancel`,
        method: 'POST',
        data: reason?.trim() ? { reason: reason.trim() } : {},
      },
      PUBLIC_FETCH_OPTIONS,
    ),
};
