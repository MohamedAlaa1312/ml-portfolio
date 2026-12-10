import React from 'react';
import { ThemeService } from '@/themes';
import { AdminModeSync } from '@/components/admin/AdminModeSync';

export const dynamic = 'force-dynamic';

/**
 * The admin console follows the active public theme: the palette tokens switch
 * to the Monochrome set when that theme is live, and to Mono's light values when
 * the visitor's saved mode is light. Every admin screen sits inside this wrapper.
 */
export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const theme = await ThemeService.getActiveTheme().catch(() => null);
  const isMono = theme?.id?.toLowerCase() === 'monochrome';

  return (
    <div data-admin-theme={isMono ? 'mono' : 'red'} className="min-h-screen">
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{if(localStorage.getItem('mono-mode')==='light'){document.documentElement.setAttribute('data-mono-mode','light');}else{document.documentElement.removeAttribute('data-mono-mode');}}catch(e){}",
        }}
      />
      <AdminModeSync />
      {children}
    </div>
  );
}
