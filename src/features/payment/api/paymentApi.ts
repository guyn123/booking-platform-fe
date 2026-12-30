import { fetcher } from '@/api/Fetcher';
import {
  BookingPaymentOverviewResponse,
  CollectPaymentPayload,
  ConfirmPaymentPayload,
  CreateManagePaymentPayload,
  CreatePublicPaymentPayload,
  PaymentActionResponse,
  PaymentResponse,
  RefundPaymentPayload,
  UpdateVenueBankAccountPayload,
  VenueBankAccountResponse,
  VietnamBankInfo,
} from '../types';

const PUBLIC_OPTIONS = {
  withAuth: false,
  skipAuthRefresh: true,
};

const OPTIONAL_AUTH_PUBLIC_OPTIONS = {
  withAuth: true,
  skipAuthRefresh: true,
};

export const publicPaymentApi = {
  listBanks: () =>
    fetcher<VietnamBankInfo[]>(
      {
        url: '/public/payments/banks',
        method: 'GET',
      },
      PUBLIC_OPTIONS,
    ),

  initializePublicPayment: (
    bookingId: string,
    payload: CreatePublicPaymentPayload,
  ) =>
    fetcher<PaymentResponse>(
      {
        url: `/public/bookings/${encodeURIComponent(bookingId)}/payments`,
        method: 'POST',
        data: payload,
      },
      OPTIONAL_AUTH_PUBLIC_OPTIONS,
    ),

  getPublicPaymentStatus: (bookingId: string, holdToken: string) =>
    fetcher<BookingPaymentOverviewResponse>(
      {
        url: `/public/bookings/${encodeURIComponent(bookingId)}/payment-status`,
        method: 'GET',
        params: { holdToken },
      },
      OPTIONAL_AUTH_PUBLIC_OPTIONS,
    ),
};

export const ownerBankApi = {
  getBankAccount: (venueId: string) =>
    fetcher<VenueBankAccountResponse>({
      url: `/owner/venues/${encodeURIComponent(venueId)}/bank-account`,
      method: 'GET',
    }),

  updateBankAccount: (
    venueId: string,
    payload: UpdateVenueBankAccountPayload,
  ) =>
    fetcher<VenueBankAccountResponse>({
      url: `/owner/venues/${encodeURIComponent(venueId)}/bank-account`,
      method: 'PUT',
      data: payload,
    }),

  clearBankAccount: (venueId: string) =>
    fetcher<VenueBankAccountResponse>({
      url: `/owner/venues/${encodeURIComponent(venueId)}/bank-account`,
      method: 'DELETE',
    }),
};

export const managePaymentApi = {
  getBookingPaymentSummary: (bookingId: string) =>
    fetcher<BookingPaymentOverviewResponse>({
      url: `/manage/bookings/${encodeURIComponent(bookingId)}/payments/summary`,
      method: 'GET',
    }),

  initializeManagePayment: (
    bookingId: string,
    payload: CreateManagePaymentPayload,
  ) =>
    fetcher<PaymentResponse>({
      url: `/manage/bookings/${encodeURIComponent(bookingId)}/payments`,
      method: 'POST',
      data: payload,
    }),

  collectCounterPayment: (bookingId: string, payload: CollectPaymentPayload) =>
    fetcher<PaymentActionResponse>({
      url: `/manage/bookings/${encodeURIComponent(bookingId)}/payments/collect`,
      method: 'POST',
      data: payload,
    }),

  refundBookingPayment: (bookingId: string, payload: RefundPaymentPayload) =>
    fetcher<PaymentActionResponse>({
      url: `/manage/bookings/${encodeURIComponent(bookingId)}/payments/refund`,
      method: 'POST',
      data: payload,
    }),

  confirmPendingPayment: (
    paymentId: string,
    payload?: ConfirmPaymentPayload,
  ) =>
    fetcher<PaymentActionResponse>({
      url: `/manage/payments/${encodeURIComponent(paymentId)}/confirm`,
      method: 'POST',
      data: payload ?? {},
    }),

  cancelPendingPayment: (paymentId: string, reason?: string) =>
    fetcher<PaymentActionResponse>({
      url: `/manage/payments/${encodeURIComponent(paymentId)}/cancel`,
      method: 'POST',
      data: reason?.trim() ? { reason: reason.trim() } : {},
    }),
};
