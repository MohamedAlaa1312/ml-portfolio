'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { buildSectionNavLinks } from '@/lib/nav-links';
import { getInitials } from '@/lib/initials';
import type { ThemeNavigationProps } from '../../types';
import { applySiteMode, readStoredMode, storeMode } from '@/lib/site-mode';

/**
 * Floating glass pill navigation. The active item is a solid blue pill that
 * slides between items, and the whole bar inverts over the light projects
 * section so it stays legible.
 */
export const AuroraNavbar: React.FC<ThemeNavigationProps> = ({
  name = 'Mohamed Alaa',
  role = 'Machine Learning Engineer',
  resumeUrl,
  logoUrl,
  sections,
}) => {
  const links = buildSectionNavLinks(sections);
  const [activeHref, setActiveHref] = useState(links[0]?.href ?? '#hero');
  // The bar flips to dark-on-light over the light projects section, and in light
  // mode the whole page is light, so it stays flipped there.
  const [overLightSection, setOverLightSection] = useState(false);
  const [mode, setMode] = useState<'dark' | 'light'>('dark');
  useEffect(() => {
    const next = readStoredMode() ?? 'dark';
    setMode(next);
    applySiteMode(next);
  }, []);
  const toggleMode = useCallback(() => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      applySiteMode(next);
      storeMode(next);
      return next;
    });
  }, []);
  const [open, setOpen] = useState(false);
  const [pill, setPill] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const measure = useCallback(() => {
    const node = itemRefs.current[activeHref];
    if (!node) {
      setPill((prev) => ({ ...prev, visible: false }));
      return;
    }
    setPill({ left: node.offsetLeft, width: node.offsetWidth, visible: true });
  }, [activeHref]);

  useLayoutEffect(() => {
    measure();
  }, [measure, links.length]);

  useEffect(() => {
    const onResize = () => measure();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [measure]);

  // Track which section owns the viewport, and whether a light section is behind the bar.
  useEffect(() => {
    const targets = links
      .map((link) => document.querySelector<HTMLElement>(link.href))
      .filter((el): el is HTMLElement => Boolean(el));
    const lightSections = Array.from(document.querySelectorAll<HTMLElement>('[data-nav-invert]'));

    if (typeof IntersectionObserver === 'undefined') return;

    // Active section = the last one whose top has passed the reading line, so the
    // pill follows the section at the top of the viewport rather than whichever
    // section happens to cover the most of it.
    const syncActive = () => {
      const line = window.innerHeight * 0.32;
      let current = targets[0]?.id ? `#${targets[0].id}` : links[0]?.href;
      for (const target of targets) {
        if (target.getBoundingClientRect().top - line <= 0) current = `#${target.id}`;
      }
      if (current) setActiveHref(current);
    };

    const sectionObserver = new IntersectionObserver(syncActive, {
      threshold: [0, 0.1, 0.5, 1],
    });
    targets.forEach((el) => sectionObserver.observe(el));
    window.addEventListener('scroll', syncActive, { passive: true });
    syncActive();

    const lightObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setOverLightSection(true);
          else if (entry.boundingClientRect.top > 0 || entry.boundingClientRect.bottom < 0) {
            setOverLightSection(false);
          }
        });
      },
      { rootMargin: '-80px 0px -95% 0px', threshold: 0 }
    );
    lightSections.forEach((el) => lightObserver.observe(el));

    return () => {
      sectionObserver.disconnect();
      window.removeEventListener('scroll', syncActive);
      lightObserver.disconnect();
    };
  }, [links]);

  const inverted = overLightSection || mode === 'light';

  const surface = inverted
    ? 'bg-white/85 border-black/10 text-[var(--a-deep)] shadow-[0_10px_40px_-15px_rgba(0,0,0,0.35)]'
    : 'bg-[var(--a-panel)]/70 border-[var(--a-line)] text-[var(--a-ink)] shadow-[0_10px_40px_-15px_rgba(0,0,0,0.8)]';
  const idleItem = inverted ? 'text-[#3A1A1E] hover:text-[#120A0C]' : 'text-[#C9B8BB] hover:text-white';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 sm:top-6">
      <div
        className={`pointer-events-auto flex max-w-full items-center gap-1 rounded-full border px-2 py-2 backdrop-blur-xl transition-colors duration-300 ${surface}`}
      >
        <a
          href="#hero"
          aria-label={`${name} — ${role}`}
          className="mr-1 flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--a-line-strong)] bg-[var(--a-panel-2)] text-[11px] font-bold tracking-tight"
        >
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={name}
              width={36}
              height={36}
              className="h-full w-full object-cover"
              sizes="36px"
            />
          ) : (
            <span aria-hidden="true">{getInitials(name)}</span>
          )}
        </a>

        <nav aria-label="Main Navigation" className="relative hidden items-center sm:flex">
          <span
            aria-hidden="true"
            className="absolute top-0 h-full rounded-full bg-[var(--a-accent-3)] transition-all duration-300 ease-out motion-reduce:transition-none"
            style={{
              left: pill.left,
              width: pill.width,
              opacity: pill.visible ? 1 : 0,
            }}
          />
          {links.map((link) => {
            const active = link.href === activeHref;
            return (
              <a
                key={link.href}
                href={link.href}
                ref={(node) => {
                  itemRefs.current[link.href] = node;
                }}
                aria-current={active ? 'true' : undefined}
                className={`relative z-10 rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-200 ${
                  active ? 'text-white' : idleItem
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {resumeUrl && (
          <a
            href={resumeUrl}
            target={/^https?:/i.test(resumeUrl) || resumeUrl.endsWith('.pdf') ? '_blank' : undefined}
            rel="noopener noreferrer"
            className="ml-1 hidden shrink-0 rounded-full bg-[var(--a-accent-3)] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[var(--a-accent-2)] sm:inline-flex"
          >
            CV
          </a>
        )}

        <button
          type="button"
          onClick={toggleMode}
          aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          aria-pressed={mode === 'light'}
          title={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          className={`ml-1 hidden h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors sm:inline-flex ${
            inverted
              ? 'border-black/15 text-[#120A0C] hover:bg-black/5'
              : 'border-[var(--a-line)] text-[var(--a-ink)] hover:bg-[var(--a-veil)]'
          }`}
        >
          <span aria-hidden="true" className="text-[13px] leading-none">{mode === 'light' ? '\u2600' : '\u263e'}</span>
          {mode === 'light' ? 'Light' : 'Dark'}
        </button>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls="aurora-mobile-nav"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm sm:hidden ${
            inverted ? 'border-black/10' : 'border-white/15'
          }`}
        >
          <span aria-hidden="true">{open ? '✕' : '☰'}</span>
        </button>
      </div>

      {open && (
        <div
          id="aurora-mobile-nav"
          className={`pointer-events-auto absolute top-16 left-4 right-4 rounded-3xl border p-4 backdrop-blur-xl sm:hidden ${
            inverted ? 'border-black/10 bg-white/95 text-[#120A0C]' : 'border-white/10 bg-[#170D10]/95 text-[#F6EFEF]'
          }`}
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`rounded-2xl px-4 py-3 text-sm font-medium ${
                  link.href === activeHref ? 'bg-[var(--a-accent-3)] text-white' : idleItem
                }`}
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={toggleMode}
              className={`mt-2 rounded-2xl border px-4 py-3 text-center text-sm font-medium ${
                inverted ? 'border-black/15 text-[#120A0C]' : 'border-[var(--a-line)] text-[var(--a-ink)]'
              }`}
            >
              {mode === 'light' ? '\u2600  Light mode' : '\u263e  Dark mode'}
            </button>
            {resumeUrl && (
              <a
                href={resumeUrl}
                target={/^https?:/i.test(resumeUrl) || resumeUrl.endsWith('.pdf') ? '_blank' : undefined}
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="mt-2 rounded-2xl bg-[var(--a-accent-3)] px-4 py-3 text-center text-sm font-semibold text-white"
              >
                View CV
              </a>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default AuroraNavbar;
