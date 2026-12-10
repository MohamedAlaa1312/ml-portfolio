import React from 'react';
import type { ThemeFooterProps } from '../../types';
import { parseSocialLinks } from '@/lib/social-utils';
import Reveal from './Reveal';

export const AuroraFooter: React.FC<ThemeFooterProps> = ({ name = 'Mohamed Alaa', role, siteSettings }) => {
  const settings = siteSettings ?? null;
  const socials = parseSocialLinks(settings?.social_links).filter((item) => item.enabled && item.status !== 'archived');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--a-line)] px-4 py-10 sm:px-6">
      <Reveal className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-xs text-[var(--a-muted-2)]">
          © {year} {name}
          {role ? ` — ${role}` : ''}
        </p>
        {socials.length > 0 && (
          <ul className="flex flex-wrap items-center gap-4 text-xs text-[var(--a-ink-3)]">
            {socials.map((social) => (
              <li key={social.id}>
                <a
                  href={social.url}
                  target={social.url.startsWith('mailto:') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-[var(--a-accent-2)]"
                >
                  {social.label || social.platform}
                </a>
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </footer>
  );
};

export default AuroraFooter;
