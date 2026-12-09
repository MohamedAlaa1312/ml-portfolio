import { notFound } from 'next/navigation';
import DesignSystemShowcase from './DesignSystemShowcase';

export const metadata = {
  title: 'Design System Showcase',
  robots: { index: false, follow: false },
};

/**
 * Internal visual reference for the design primitives.
 *
 * It was reachable on the public deployment, so a visitor (or a recruiter) could
 * land on a page labelled "Phase 2 // Design System Foundations". It now 404s in
 * production and stays available in local development.
 */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return <DesignSystemShowcase />;
}
