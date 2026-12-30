import {
  fetchSearchFiltersServer,
  fetchSearchVenuesServer,
} from '@/features/discovery/api/discoveryServerApi';
import {
  createDefaultDiscoveryParams,
  getTodayIsoVn,
} from '@/features/discovery/utils/discoveryHelpers';
import LandingPageExperience from './components/LandingPageExperience';
import './index.scss';

export const dynamic = 'force-dynamic';

export default async function SportsBookingLandingPage() {
  const todayIso = getTodayIsoVn();
  const [filtersResult, venuesResult] = await Promise.all([
    fetchSearchFiltersServer(),
    fetchSearchVenuesServer({
      ...createDefaultDiscoveryParams(todayIso),
      size: 12,
    }),
  ]);

  return (
    <LandingPageExperience
      initialDate={todayIso}
      initialRealVenues={
        venuesResult.status === 'ok' ? venuesResult.data.items : null
      }
      initialFiltersMeta={
        filtersResult.status === 'ok' ? filtersResult.data : null
      }
    />
  );
}
