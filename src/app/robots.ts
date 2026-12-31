import type { MetadataRoute } from 'next';
import { buildAbsoluteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/tim-san'],
        disallow: [
          '/admin',
          '/dashboard',
          '/onboarding',
          '/lich-cua-toi',
          '/don-dat/',
          '/thanh-toan/',
          '/accept-invite',
          '/login',
          '/register',
          '/permission-denied',
        ],
      },
    ],
    sitemap: buildAbsoluteUrl('/sitemap.xml'),
  };
}
