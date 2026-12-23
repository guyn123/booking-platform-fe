import { PriceCalculationResult } from '@/features/pricing-policy/types';
import { ResourceCategory } from '@/features/resource/types';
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
