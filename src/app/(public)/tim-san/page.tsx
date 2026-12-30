import type { Metadata } from 'next';
import {
  fetchSearchFiltersServer,
  fetchSearchVenuesServer,
} from '@/features/discovery/api/discoveryServerApi';
import { DiscoverySearchClient } from '@/features/discovery/components/DiscoverySearchClient';
import { parseDiscoverySearchParams } from '@/features/discovery/utils/discoveryHelpers';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Tìm sân thể thao & phòng học nhóm trống | ĐặtChỗ',
  description:
    'Tìm kiếm sân cầu lông, bóng đá mini, pickleball, tennis và phòng học nhóm theo khu vực, thuộc tính sân và khung giờ trống thực tế trên ĐặtChỗ.',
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
