import type { Metadata } from 'next';
import type { SiteSettings } from './supabase/types';

/**
 * Single source of truth for the site origin and the public metadata object.
 *
 * Both the root layout and the homepage used to build this object separately,
 * which meant the homepage silently shadowed the layout version: editing the
 * layout copy changed nothing a visitor ever saw.
 */

export const DEFAULT_SITE_ORIGIN = 'https://ml-portfolio-theta.vercel.app';

export const DEFAULT_SITE_DESCRIPTION =
  'Machine Learning Engineer portfolio showcasing AI architectures, deep learning models, data science pipelines, and verified certifications.';

export const DEFAULT_OG_IMAGE_PATH = '/images/og-cover-1200x630.jpg';

/** Resolves the canonical origin, preferring an explicitly configured site URL. */
export function getSiteOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return DEFAULT_SITE_ORIGIN;
}

/** Turns a CMS image path into an absolute URL so social cards render everywhere. */
export function resolveAbsoluteUrl(value: string | null | undefined, origin: string, fallbackPath: string): string {
  const raw = value?.trim() || fallbackPath;

  if (/^https?:\/\//i.test(raw)) {
    return raw;
  }

  return `${origin}${raw.startsWith('/') ? '' : '/'}${raw}`;
}

export interface SiteMetadataOptions {
  /** Adds the canonical URL and favicon, which only the homepage should declare. */
  includeCanonical?: boolean;
}

export function buildSiteMetadata(
  settings: SiteSettings | null | undefined,
  options: SiteMetadataOptions = {}
): Metadata {
  const origin = getSiteOrigin();
  const siteName = settings?.site_name || settings?.name || 'Mohamed Alaa';
  const title = settings?.seo_title || `${siteName} | Machine Learning Engineer Portfolio`;
  const description =
    settings?.seo_description || settings?.site_description || DEFAULT_SITE_DESCRIPTION;
  const cmsOgImage = settings?.og_image_url || settings?.og_image || null;
  const ogImageSource = cmsOgImage || DEFAULT_OG_IMAGE_PATH;
  const ogImageUrl = resolveAbsoluteUrl(ogImageSource, origin, DEFAULT_OG_IMAGE_PATH);
  const allowIndexing = settings?.allow_indexing !== false;
  const faviconUrl = settings?.favicon_url || settings?.favicon || '/favicon.ico';

  const metadata: Metadata = {
    metadataBase: new URL(origin),
    title,
    description,
    keywords: [
      'Machine Learning Engineer',
      'Artificial Intelligence',
      'Deep Learning',
      'Data Science',
      'Python',
      'PyTorch',
      'TensorFlow',
      siteName,
      'Mohamed Alaa',
    ],
    authors: [{ name: siteName }],
    creator: siteName,
    openGraph: {
      title,
      description,
      url: origin,
      siteName: settings?.site_name || `${siteName} Portfolio`,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${siteName} — Machine Learning Engineer Portfolio`,
          type: 'image/jpeg',
        },
      ],
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
      creator: '@MohamedAlaa',
    },
    robots: {
      index: allowIndexing,
      follow: allowIndexing,
    },
  };

  if (options.includeCanonical) {
    metadata.alternates = {
      canonical: settings?.canonical_url?.startsWith('http') ? settings.canonical_url : origin,
    };
    metadata.icons = { icon: faviconUrl };
  }

  return metadata;
}
