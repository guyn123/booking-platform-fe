import type { MetadataRoute } from 'next';
import { fetchSearchVenuesServer } from '@/features/discovery/api/discoveryServerApi';
import {
  createDefaultDiscoveryParams,
  getTodayIsoVn,
} from '@/features/discovery/utils/discoveryHelpers';
import { buildAbsoluteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const SITEMAP_PAGE_SIZE = 50;
const SITEMAP_MAX_PAGES = 20;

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
    const seenSlugs = new Set<string>();
    const venueEntries: MetadataRoute.Sitemap = [];

    for (let page = 0; page < SITEMAP_MAX_PAGES; page++) {
      const res = await fetchSearchVenuesServer({
        ...createDefaultDiscoveryParams(todayIso),
        page,
        size: SITEMAP_PAGE_SIZE,
      });
      if (res.status !== 'ok') {
        break;
      }

      for (const venue of res.data.items) {
        if (!venue.slug || seenSlugs.has(venue.slug)) continue;
        seenSlugs.add(venue.slug);
        venueEntries.push({
          url: buildAbsoluteUrl(`/${encodeURIComponent(venue.slug)}`),
          lastModified: now,
          changeFrequency: 'daily',
          priority: 0.8,
        });
      }

      if (page + 1 >= res.data.totalPages || res.data.items.length === 0) {
        break;
      }
    }

    return [...baseEntries, ...venueEntries];
  } catch {
    return baseEntries;
  }
}
