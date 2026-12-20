import { fetcher } from '@/api/Fetcher';
import {
  CreateTenantPayload,
  CreateVenuePayload,
  OpeningHoursItem,
  SlugCheckResponse,
  TenantResponse,
  UpdateTenantPayload,
  UpdateVenuePayload,
  VenueResponse,
} from '../types';

export const tenantApi = {
  createMyTenant: (payload: CreateTenantPayload) =>
    fetcher<TenantResponse>({
      url: '/owner/tenant',
      method: 'POST',
      data: { name: payload.name.trim() },
    }),

  getMyTenant: () =>
    fetcher<TenantResponse>({
      url: '/owner/tenant',
      method: 'GET',
    }),

  updateMyTenant: (payload: UpdateTenantPayload) =>
    fetcher<TenantResponse>({
      url: '/owner/tenant',
      method: 'PUT',
      data: { name: payload.name.trim() },
    }),
};

export const venueApi = {
  listMyVenues: () =>
    fetcher<VenueResponse[]>({
      url: '/owner/venues',
      method: 'GET',
    }),

  getMyVenue: (venueId: string) =>
    fetcher<VenueResponse>({
      url: `/owner/venues/${venueId}`,
      method: 'GET',
    }),

  createVenue: (payload: CreateVenuePayload) =>
    fetcher<VenueResponse>({
      url: '/owner/venues',
      method: 'POST',
      data: payload,
    }),

  updateVenue: (venueId: string, payload: UpdateVenuePayload) =>
    fetcher<VenueResponse>({
      url: `/owner/venues/${venueId}`,
      method: 'PUT',
      data: payload,
    }),

  deleteVenue: (venueId: string) =>
    fetcher<null>({
      url: `/owner/venues/${venueId}`,
      method: 'DELETE',
    }),

  getOpeningHours: (venueId: string) =>
    fetcher<OpeningHoursItem[]>({
      url: `/owner/venues/${venueId}/opening-hours`,
      method: 'GET',
    }),

  replaceOpeningHours: (venueId: string, hours: OpeningHoursItem[]) =>
    fetcher<OpeningHoursItem[]>({
      url: `/owner/venues/${venueId}/opening-hours`,
      method: 'PUT',
      data: { hours },
    }),

  checkSlug: (slug: string, excludeVenueId?: string) =>
    fetcher<SlugCheckResponse>({
      url: '/owner/venues/check-slug',
      method: 'GET',
      params: {
        slug: slug.trim().toLowerCase(),
        ...(excludeVenueId ? { excludeVenueId } : {}),
      },
    }),
};
