import { fetcher } from '@/api/Fetcher';
import {
  CreateResourcePayload,
  ResourceCategory,
  ResourceResponse,
  ResourceTypeResponse,
  TenantResourceUsageResponse,
  UpdateResourcePayload,
} from '../types';

export const resourceTypeApi = {
  listAvailable: (params?: {
    category?: ResourceCategory;
    includeInactive?: boolean;
  }) =>
    fetcher<ResourceTypeResponse[]>({
      url: '/owner/resource-types',
      method: 'GET',
      params,
    }),

  getById: (resourceTypeId: string) =>
    fetcher<ResourceTypeResponse>({
      url: `/owner/resource-types/${resourceTypeId}`,
      method: 'GET',
    }),
};

export const resourceApi = {
  getUsage: () =>
    fetcher<TenantResourceUsageResponse>({
      url: '/owner/resources/usage',
      method: 'GET',
    }),

  listByVenue: (
    venueId: string,
    params?: { resourceTypeId?: string; activeOnly?: boolean },
  ) =>
    fetcher<ResourceResponse[]>({
      url: `/owner/venues/${venueId}/resources`,
      method: 'GET',
      params,
    }),

  getById: (venueId: string, resourceId: string) =>
    fetcher<ResourceResponse>({
      url: `/owner/venues/${venueId}/resources/${resourceId}`,
      method: 'GET',
    }),

  create: (venueId: string, payload: CreateResourcePayload) =>
    fetcher<ResourceResponse>({
      url: `/owner/venues/${venueId}/resources`,
      method: 'POST',
      data: payload,
    }),

  update: (
    venueId: string,
    resourceId: string,
    payload: UpdateResourcePayload,
  ) =>
    fetcher<ResourceResponse>({
      url: `/owner/venues/${venueId}/resources/${resourceId}`,
      method: 'PUT',
      data: payload,
    }),

  remove: (venueId: string, resourceId: string) =>
    fetcher<null>({
      url: `/owner/venues/${venueId}/resources/${resourceId}`,
      method: 'DELETE',
    }),
};
