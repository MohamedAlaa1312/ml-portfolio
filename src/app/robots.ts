import type { MetadataRoute } from 'next';
import { CmsService } from '@/services/cms.service';
import { getSiteOrigin } from '@/lib/site-metadata';

export const dynamic = 'force-dynamic';

/**
 * /robots.txt was missing entirely, so crawlers had no sitemap pointer and no
 * guidance to stay out of the admin console.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await CmsService.getSiteSettings().catch(() => null);
  const origin = getSiteOrigin();

  if (settings?.allow_indexing === false) {
    return {
      rules: [{ userAgent: '*', disallow: '/' }],
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/design-system', '/preview'],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
