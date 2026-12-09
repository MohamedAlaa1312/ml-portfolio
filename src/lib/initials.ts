/**
 * Derives a short monogram from a display name.
 *
 * The navigation and footer used to hardcode the initials of a different name,
 * which showed the wrong monogram as soon as the CMS name changed.
 */
export function getInitials(name?: string | null, fallback = 'MA'): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return fallback;
  }

  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? '' : '';
  const initials = `${first}${last}`.toUpperCase();

  return initials || fallback;
}
