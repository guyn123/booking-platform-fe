import { CustomerFlagSummary } from '@/features/customer-flags/types';
import {
  BookingSource,
  BookingStatus,
  CancelledBy,
} from '@/features/public-booking/types';

export interface ManageBookingItemResponse {
  id: string;
  code: string;
  status: BookingStatus;
  source: BookingSource;
  venueId: string;
  resourceId: string;
  resourceName: string | null;
  resourceTypeName: string | null;
  date: string;
  startTime: string;
  endTime: string;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  customerName: string | null;
  customerPhone: string | null;
  customerEmail: string | null;
  participants: number | null;
  purpose: string | null;
  note: string | null;
  priceTotal: number;
  depositRequired: number;
  netPaid?: number;
  paymentStatus?: string;
  customerFlag?: CustomerFlagSummary | null;
  holdExpiresAt: string | null;
  confirmedAt: string | null;
  checkedInAt: string | null;
  cancelledAt: string | null;
  cancelledBy: CancelledBy | null;
  cancelReason: string | null;
  version: number;
  createdAt: string;
}

export interface ManageResourceScheduleRow {
  resourceId: string;
  resourceTypeId: string;
  resourceTypeName: string | null;
  name: string;
  capacity: number | null;
  slotMinutes: number;
  active: boolean;
  bookings: ManageBookingItemResponse[];
}

export interface ScheduleStatsSummary {
  totalActiveBookings: number;
  heldCount: number;
  confirmedCount: number;
  checkedInCount: number;
  completedCount: number;
  cancelledCount: number;
  expectedRevenue: number;
}

export interface ManageVenueScheduleResponse {
  venueId: string;
  slug: string;
  venueName: string;
  timezone: string;
  date: string;
  dayOfWeek: number;
  open: boolean;
  openTime: string | null;
  closeTime: string | null;
  stats: ScheduleStatsSummary;
  resources: ManageResourceScheduleRow[];
}

export interface CreateStaffBookingPayload {
  resourceId: string;
  date: string;
  startTime: string;
  endTime: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  participants?: number;
  purpose?: string;
  note?: string;
  overridePriceTotal?: number;
}

export interface ManageCancelBookingPayload {
  reason?: string;
}
