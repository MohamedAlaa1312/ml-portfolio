'use client';

import { useEffect } from 'react';

/**
 * Keeps the document-level mono light-mode attribute in step with the visitor's
 * saved preference. The inline script in the admin layout covers a cold page
 * load; this covers client-side navigation between admin screens, where that
 * script never runs again.
 */
export function AdminModeSync() {
  useEffect(() => {
    const sync = () => {
      try {
        if (window.localStorage.getItem('mono-mode') === 'light') {
          document.documentElement.setAttribute('data-mono-mode', 'light');
        } else {
          document.documentElement.removeAttribute('data-mono-mode');
        }
      } catch {
        /* localStorage unavailable; leave the default dark palette in place */
      }
    };

    sync();
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  return null;
}
