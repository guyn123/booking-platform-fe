import type { MetadataRoute } from 'next';
import { fetchSearchVenuesServer } from '@/features/discovery/api/discoveryServerApi';
import {
  createDefaultDiscoveryParams,
  getTodayIsoVn,
} from '@/features/discovery/utils/discoveryHelpers';
import { buildAbsoluteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const baseEntries: MetadataRoute.Sitemap = [
    {
      url: buildAbsoluteUrl('/'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: buildAbsoluteUrl('/tim-san'),
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 0.9,
    },
  ];

  try {
    const todayIso = getTodayIsoVn();
    const res = await fetchSearchVenuesServer({
      ...createDefaultDiscoveryParams(todayIso),
      size: 100,
    });
    if (res.status !== 'ok') {
      return baseEntries;
    }

    const venueEntries: MetadataRoute.Sitemap = res.data.items.map(venue => ({
      url: buildAbsoluteUrl(`/${encodeURIComponent(venue.slug)}`),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    }));

    return [...baseEntries, ...venueEntries];
  } catch {
    return baseEntries;
  }
}
