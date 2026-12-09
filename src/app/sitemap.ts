import type { MetadataRoute } from 'next';
import { getSiteOrigin } from '@/lib/site-metadata';

export const dynamic = 'force-dynamic';

/**
 * The portfolio is a single public page; the sitemap exists so search engines
 * receive an explicit canonical URL instead of discovering anchors.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteOrigin();

  return [
    {
      url: `${origin}/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];
}
