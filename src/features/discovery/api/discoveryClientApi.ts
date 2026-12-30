import { fetcher } from '@/api/Fetcher';
import {
  DiscoverySearchParams,
  PublicSearchFiltersResponse,
  PublicVenueSearchResponse,
} from '../types';
import { buildDiscoveryQueryRecord } from '../utils/discoveryHelpers';

export const discoveryClientApi = {
  getSearchFilters: () =>
    fetcher<PublicSearchFiltersResponse>(
      {
        url: '/public/search/filters',
        method: 'GET',
      },
      { withAuth: false, skipAuthRefresh: true },
    ),

  searchVenues: (params: DiscoverySearchParams) =>
    fetcher<PublicVenueSearchResponse>(
      {
        url: '/public/search',
        method: 'GET',
        params: buildDiscoveryQueryRecord(params),
      },
      { withAuth: false, skipAuthRefresh: true },
    ),
};
