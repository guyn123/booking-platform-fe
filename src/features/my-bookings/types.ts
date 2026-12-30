import { BookingPaymentStatus, PaymentResponse } from '@/features/payment/types';
import {
  BookingSource,
  BookingStatus,
  CancelledBy,
  PublicBookingDetailResponse,
} from '@/features/public-booking/types';

export type MyBookingTab = 'all' | 'upcoming' | 'past' | 'cancelled';

export interface CustomerBookingCounts {
  all: number;
  upcoming: number;
  past: number;
  cancelled: number;
}

export interface CustomerBookingItem {
  id: string;
  code: string;
  status: BookingStatus;
  source: BookingSource;
  venueId: string;
  venueSlug: string;
  venueName: string;
  venueAddress: string;
  venuePhone: string | null;
  venueCoverImageUrl: string | null;
  timezone: string;
  resourceId: string;
  resourceName: string;
  resourceTypeName: string | null;
  date: string;
  startTime: string;
  endTime: string;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  priceTotal: number;
  depositRequired: number;
  netPaid: number;
  remainingAmount: number;
  paymentStatus: BookingPaymentStatus;
  confirmedAt: string | null;
  checkedInAt: string | null;
  cancelledAt: string | null;
  cancelledBy: CancelledBy | null;
  cancelReason: string | null;
  freeCancelHours: number;
  freeCancelDeadline: string;
  canCancel: boolean;
  freeCancelEligible: boolean;
  createdAt: string;
}

export interface CustomerBookingListResponse {
  items: CustomerBookingItem[];
  counts: CustomerBookingCounts;
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface CustomerBookingDetailResponse {
  booking: PublicBookingDetailResponse;
  venueCoverImageUrl: string | null;
  remainingAmount: number;
  payments: PaymentResponse[];
}
