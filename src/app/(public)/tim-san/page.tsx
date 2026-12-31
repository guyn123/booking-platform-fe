import type { Metadata } from 'next';
import {
  fetchSearchFiltersServer,
  fetchSearchVenuesServer,
} from '@/features/discovery/api/discoveryServerApi';
import { DiscoverySearchClient } from '@/features/discovery/components/DiscoverySearchClient';
import { parseDiscoverySearchParams } from '@/features/discovery/utils/discoveryHelpers';
import { buildAbsoluteUrl, SITE_NAME } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const PAGE_TITLE = 'Tìm sân thể thao & phòng học nhóm trống';
const PAGE_DESCRIPTION =
  'Tìm kiếm sân cầu lông, bóng đá mini, pickleball, tennis và phòng học nhóm theo khu vực, thuộc tính sân và khung giờ trống thực tế trên ĐặtChỗ.';

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: buildAbsoluteUrl('/tim-san'),
  },
  openGraph: {
    title: `${PAGE_TITLE} | ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
    url: buildAbsoluteUrl('/tim-san'),
    siteName: SITE_NAME,
    type: 'website',
    locale: 'vi_VN',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${PAGE_TITLE} | ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
  },
};

interface TimSanPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function TimSanPage({ searchParams }: TimSanPageProps) {
  const rawSearchParams = await searchParams;
  const initialParams = parseDiscoverySearchParams(rawSearchParams);

  const [filtersResult, searchResult] = await Promise.all([
    fetchSearchFiltersServer(),
    fetchSearchVenuesServer(initialParams),
  ]);

  return (
    <DiscoverySearchClient
      initialParams={initialParams}
      initialFilters={filtersResult.status === 'ok' ? filtersResult.data : null}
      initialResults={searchResult.status === 'ok' ? searchResult.data : null}
      initialError={
        searchResult.status === 'error' ? searchResult.message : null
      }
    />
  );
}
