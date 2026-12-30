import {
  PriceBreakdownItem,
  PriceCalculationResult,
} from '@/features/pricing-policy/types';
import { ResourceCategory } from '@/features/resource/types';
import { VenueImageResponse } from '@/features/venue-images/types';
import { OpeningHoursItem } from '@/features/venue/types';

export type AvailabilitySlotStatus =
  | 'AVAILABLE'
  | 'HELD'
  | 'BOOKED'
  | 'PAST'
  | 'UNAVAILABLE'
  | 'UNPRICED';

export interface PublicBookingPolicySummary {
  requireLogin: boolean;
  holdMinutes: number;
  minDurationMinutes: number | null;
  maxDurationMinutes: number | null;
  maxHoursPerWeek: number | null;
  minAdvanceMinutes: number;
  maxAdvanceDays: number;
  freeCancelHours: number;
  depositPercent: number;
}

export interface PublicResourceTypeSummary {
  id: string;
  code: string;
  name: string;
  category: ResourceCategory;
  icon: string | null;
  slotMinutes: number;
  resourceCount: number;
  policy: PublicBookingPolicySummary;
}

export interface PublicResourceResponse {
  id: string;
  resourceTypeId: string;
  resourceTypeCode: string;
  resourceTypeName: string;
  category: ResourceCategory;
  slotMinutes: number;
  name: string;
  description: string | null;
  capacity: number | null;
  attributes: Record<string, unknown>;
  sortOrder: number;
  minPricePerHour: number | null;
  maxPricePerHour: number | null;
  images?: VenueImageResponse[];
}

export interface PublicVenueDetailResponse {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  address: string;
  ward: string | null;
  district: string | null;
  city: string;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  contactEmail: string | null;
  timezone: string;
  openingHours: OpeningHoursItem[];
  resourceTypes: PublicResourceTypeSummary[];
  resources: PublicResourceResponse[];
  images?: VenueImageResponse[];
  minPricePerHour: number | null;
  maxPricePerHour: number | null;
}

export interface AvailabilitySlotResponse {
  startTime: string;
  endTime: string;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  status: AvailabilitySlotStatus;
  bookable: boolean;
  price: number | null;
  depositRequired: number | null;
  pricingLabel: string | null;
}

export interface ResourceAvailabilityResponse {
  resourceId: string;
  resourceTypeId: string;
  resourceTypeCode: string;
  resourceTypeName: string;
  category: ResourceCategory;
  name: string;
  description: string | null;
  capacity: number | null;
  attributes: Record<string, unknown>;
  slotMinutes: number;
  policy: PublicBookingPolicySummary;
  slots: AvailabilitySlotResponse[];
}

export interface VenueAvailabilityResponse {
  venueId: string;
  slug: string;
  venueName: string;
  timezone: string;
  date: string;
  dayOfWeek: number;
  open: boolean;
  openTime: string | null;
  closeTime: string | null;
  resources: ResourceAvailabilityResponse[];
}

export interface PublicPriceQuoteRequest {
  resourceId: string;
  date: string;
  startTime: string;
  endTime: string;
}

export type PublicPriceQuoteResponse = PriceCalculationResult;

export type BookingStatus =
  | 'HELD'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'COMPLETED'
  | 'NO_SHOW';

export type BookingSource = 'ONLINE' | 'STAFF';

export type CancelledBy = 'CUSTOMER' | 'STAFF' | 'SYSTEM';

export interface CreateBookingHoldPayload {
  resourceId: string;
  date: string;
  startTime: string;
  endTime: string;
  guestName?: string;
  guestPhone?: string;
  guestEmail?: string;
  participants?: number;
  purpose?: string;
  note?: string;
}

export interface BookingHoldResponse {
  id: string;
  code: string;
  status: BookingStatus;
  venueId: string;
  venueSlug: string;
  venueName: string;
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
  depositPercent: number;
  priceBreakdown: PriceBreakdownItem[];
  holdMinutes: number;
  holdExpiresAt: string;
  holdToken: string;
  requireLogin: boolean;
  freeCancelHours: number;
}

export interface ConfirmBookingPayload {
  holdToken: string;
  guestName?: string;
  guestPhone?: string;
  guestEmail?: string;
  participants?: number;
  purpose?: string;
  note?: string;
}

export interface PublicBookingDetailResponse {
  id: string;
  code: string;
  status: BookingStatus;
  source: BookingSource;
  venueId: string;
  venueSlug: string;
  venueName: string;
  venueAddress: string;
  venuePhone: string | null;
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
  guestName: string | null;
  guestPhone: string | null;
  guestEmail: string | null;
  participants: number | null;
  purpose: string | null;
  note: string | null;
  priceTotal: number;
  depositRequired: number;
  netPaid?: number;
  paymentStatus?: string;
  priceBreakdown: Array<{
    ruleId?: string;
    ruleName?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    durationMinutes?: number;
    pricePerHour?: number;
    amount?: number;
  }>;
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

export interface BookingConfirmResponse {
  booking: PublicBookingDetailResponse;
  manageToken: string;
}
