import type { Metadata } from 'next';
import {
  fetchSearchFiltersServer,
  fetchSearchVenuesServer,
} from '@/features/discovery/api/discoveryServerApi';
import {
  createDefaultDiscoveryParams,
  getTodayIsoVn,
} from '@/features/discovery/utils/discoveryHelpers';
import {
  buildAbsoluteUrl,
  DEFAULT_SEO_DESCRIPTION,
  DEFAULT_SEO_TITLE,
  serializeJsonLd,
  SITE_NAME,
  SITE_URL,
} from '@/lib/seo';
import LandingPageExperience from './components/LandingPageExperience';
import './index.scss';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: DEFAULT_SEO_TITLE,
  description: DEFAULT_SEO_DESCRIPTION,
  alternates: {
    canonical: buildAbsoluteUrl('/'),
  },
  openGraph: {
    title: DEFAULT_SEO_TITLE,
    description: DEFAULT_SEO_DESCRIPTION,
    url: buildAbsoluteUrl('/'),
    siteName: SITE_NAME,
    type: 'website',
    locale: 'vi_VN',
  },
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
  description: DEFAULT_SEO_DESCRIPTION,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${SITE_URL}/tim-san?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteJsonLd) }}
      />
      <LandingPageExperience
        initialDate={todayIso}
        initialRealVenues={
          venuesResult.status === 'ok' ? venuesResult.data.items : null
        }
        initialFiltersMeta={
          filtersResult.status === 'ok' ? filtersResult.data : null
        }
      />
    </>
  );
}
