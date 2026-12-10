'use client';

import { useEffect } from 'react';
import { applySiteMode, readStoredMode, SITE_MODE_KEY } from '@/lib/site-mode';

/**
 * Keeps the document-level light/dark attribute in step with the visitor's saved
 * preference. The inline script in the root layout covers a cold page load; this
 * covers client-side navigation between admin screens, where that script never
 * runs again.
 */
export function AdminModeSync() {
  useEffect(() => {
    const sync = () => {
      const stored = readStoredMode();
      if (stored) applySiteMode(stored);
    };

    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === SITE_MODE_KEY || event.key === null) sync();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return null;
}
