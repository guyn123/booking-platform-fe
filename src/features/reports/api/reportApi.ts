import { fetcher } from '@/api/Fetcher';
import {
  OwnerPlanOverviewResponse,
  OwnerReportOverviewResponse,
} from '../types';

export const ownerReportApi = {
  getPlanOverview: () =>
    fetcher<OwnerPlanOverviewResponse>({
      url: '/owner/reports/plans',
      method: 'GET',
    }),

  getOverview: (params: {
    from?: string;
    to?: string;
    venueId?: string | null;
  }) => {
    const query: Record<string, string> = {};
    if (params.from) query.from = params.from;
    if (params.to) query.to = params.to;
    if (params.venueId) query.venueId = params.venueId;

    return fetcher<OwnerReportOverviewResponse>({
      url: '/owner/reports/overview',
      method: 'GET',
      params: query,
    });
  },
};
