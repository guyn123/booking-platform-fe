import { fetcher } from '@/api/Fetcher';
import {
  BookingPolicyResponse,
  CreatePricingRulePayload,
  PriceCalculationResult,
  PricePreviewPayload,
  PricingRuleResponse,
  UpdatePricingRulePayload,
  UpsertBookingPolicyPayload,
} from '../types';

export const bookingPolicyApi = {
  listByVenue: (venueId: string) =>
    fetcher<BookingPolicyResponse[]>({
      url: `/owner/venues/${venueId}/policies`,
      method: 'GET',
    }),

  upsert: (
    venueId: string,
    resourceTypeId: string,
    payload: UpsertBookingPolicyPayload,
  ) =>
    fetcher<BookingPolicyResponse>({
      url: `/owner/venues/${venueId}/policies/${resourceTypeId}`,
      method: 'PUT',
      data: payload,
    }),

  remove: (venueId: string, resourceTypeId: string) =>
    fetcher<null>({
      url: `/owner/venues/${venueId}/policies/${resourceTypeId}`,
      method: 'DELETE',
    }),
};

export const pricingRuleApi = {
  listByVenue: (
    venueId: string,
    params?: {
      resourceTypeId?: string;
      resourceId?: string;
      activeOnly?: boolean;
    },
  ) =>
    fetcher<PricingRuleResponse[]>({
      url: `/owner/venues/${venueId}/pricing-rules`,
      method: 'GET',
      params,
    }),

  create: (venueId: string, payload: CreatePricingRulePayload) =>
    fetcher<PricingRuleResponse>({
      url: `/owner/venues/${venueId}/pricing-rules`,
      method: 'POST',
      data: payload,
    }),

  update: (
    venueId: string,
    ruleId: string,
    payload: UpdatePricingRulePayload,
  ) =>
    fetcher<PricingRuleResponse>({
      url: `/owner/venues/${venueId}/pricing-rules/${ruleId}`,
      method: 'PUT',
      data: payload,
    }),

  remove: (venueId: string, ruleId: string) =>
    fetcher<null>({
      url: `/owner/venues/${venueId}/pricing-rules/${ruleId}`,
      method: 'DELETE',
    }),

  preview: (venueId: string, payload: PricePreviewPayload) =>
    fetcher<PriceCalculationResult>({
      url: `/owner/venues/${venueId}/pricing-rules/preview`,
      method: 'POST',
      data: payload,
    }),
};
