export const SITE_MODE_KEY = 'site-mode';
/** The key Monochrome used before the switch became site-wide. Read as a fallback. */
const LEGACY_MODE_KEY = 'mono-mode';

export type SiteMode = 'light' | 'dark';

/**
 * Applies a light/dark preference to the document. The palettes for both themes
 * read this attribute, so one switch works everywhere: the public site, the
 * admin console, the project dialog and the standalone 404 and error screens.
 */
export function applySiteMode(mode: SiteMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.mode = mode;
  // Kept in step for anything still reading the old attribute.
  document.documentElement.dataset.monoMode = mode;
}

export function readStoredMode(): SiteMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(SITE_MODE_KEY) ?? window.localStorage.getItem(LEGACY_MODE_KEY);
    return stored === 'light' ? 'light' : stored === 'dark' ? 'dark' : null;
  } catch {
    return null;
  }
}

export function storeMode(mode: SiteMode): void {
  try {
    window.localStorage.setItem(SITE_MODE_KEY, mode);
  } catch {
    /* storage blocked: the switch still works for this page */
  }
}

/**
 * Runs before the page paints so a visitor who chose light never sees the dark
 * palette first. Safe to inline: it reads one key and sets one attribute.
 */
export const SITE_MODE_INIT_SCRIPT = `(function(){try{var m=localStorage.getItem('${SITE_MODE_KEY}')||localStorage.getItem('${LEGACY_MODE_KEY}');if(m==='light'||m==='dark'){document.documentElement.setAttribute('data-mode',m);document.documentElement.setAttribute('data-mono-mode',m);}}catch(e){}})();`;
