export interface BookingPolicyResponse {
  id: string;
  tenantId: string;
  venueId: string;
  resourceTypeId: string;
  resourceTypeCode: string | null;
  resourceTypeName: string | null;
  slotMinutes: number | null;
  requireLogin: boolean;
  holdMinutes: number;
  minDurationMinutes: number | null;
  maxDurationMinutes: number | null;
  maxHoursPerWeek: number | null;
  minAdvanceMinutes: number;
  maxAdvanceDays: number;
  freeCancelHours: number;
  depositPercent: number;
  extra: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertBookingPolicyPayload {
  requireLogin: boolean;
  holdMinutes: number;
  minDurationMinutes: number | null;
  maxDurationMinutes: number | null;
  maxHoursPerWeek: number | null;
  minAdvanceMinutes: number;
  maxAdvanceDays: number;
  freeCancelHours: number;
  depositPercent: number;
  extra?: Record<string, unknown>;
}

export type PricingScopeType = 'VENUE' | 'RESOURCE_TYPE' | 'RESOURCE';

export interface PricingRuleResponse {
  id: string;
  tenantId: string;
  venueId: string;
  resourceTypeId: string | null;
  resourceTypeName: string | null;
  resourceId: string | null;
  resourceName: string | null;
  name: string;
  daysOfWeek: number[];
  startTime: string;
  endTime: string;
  pricePerHour: number;
  priority: number;
  validFrom: string | null;
  validTo: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePricingRulePayload {
  resourceTypeId?: string | null;
  resourceId?: string | null;
  name: string;
  daysOfWeek: number[];
  startTime: string;
  endTime: string;
  pricePerHour: number;
  priority?: number;
  validFrom?: string | null;
  validTo?: string | null;
  active?: boolean;
}

export type UpdatePricingRulePayload = CreatePricingRulePayload;

export interface PricePreviewPayload {
  resourceId: string;
  date: string;
  startTime: string;
  endTime: string;
}

export interface PriceBreakdownItem {
  ruleId: string;
  ruleName: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  pricePerHour: number;
  amount: number;
}

export interface PriceCalculationResult {
  priceTotal: number;
  depositRequired: number;
  depositPercent: number;
  totalDurationMinutes: number;
  priceBreakdown: PriceBreakdownItem[];
}
