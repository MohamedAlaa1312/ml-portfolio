import type { Section } from './supabase/types';

export interface NavLink {
  label: string;
  href: string;
}

/**
 * Canonical labels for the section types the CMS knows about. Anything else
 * (custom sections) falls back to the title configured in the CMS.
 */
const SECTION_LABELS: Record<string, string> = {
  hero: 'Home',
  about: 'About',
  experience: 'Experience',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  contact: 'Contact',
};

export const DEFAULT_NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '#hero' },
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Contact', href: '#contact' },
];

/**
 * Builds navigation anchors from the CMS section list so that disabled or
 * unpublished sections never produce dead in-page links.
 *
 * Falls back to the default anchors only when the CMS provides no sections at
 * all (e.g. an unconfigured install); a CMS that publishes nothing yields an
 * empty list on purpose.
 */
export function buildSectionNavLinks(
  sections?: Section[] | null,
  fallback: NavLink[] = DEFAULT_NAV_LINKS
): NavLink[] {
  if (!sections || sections.length === 0) {
    return fallback;
  }

  return sections
    .filter((section) => section.enabled && section.status === 'published')
    .slice()
    .sort((a, b) => a.display_order - b.display_order)
    .map((section) => ({
      label: SECTION_LABELS[section.type] || section.title,
      href: `#${section.slug || section.type}`,
    }));
}
