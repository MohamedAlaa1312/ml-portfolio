'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { buildSectionNavLinks } from '@/lib/nav-links';
import { getInitials } from '@/lib/initials';
import type { ThemeNavigationProps } from '../../types';

/**
 * Floating glass pill navigation. The active item is a solid blue pill that
 * slides between items, and the whole bar inverts over the light projects
 * section so it stays legible.
 */
export const MonoNavbar: React.FC<ThemeNavigationProps> = ({
  name = 'Mohamed Alaa',
  role = 'Machine Learning Engineer',
  resumeUrl,
  logoUrl,
  sections,
}) => {
  const links = buildSectionNavLinks(sections);
  const [activeHref, setActiveHref] = useState(links[0]?.href ?? '#hero');
  const [inverted, setInverted] = useState(false);
  // Light or dark: the whole theme reads its colours from these tokens, so the
  // switch only has to set one attribute on the document.
  const [mode, setMode] = useState<'dark' | 'light'>('dark');
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem('mono-mode');
    } catch {
      stored = null;
    }
    const next = stored === 'light' ? 'light' : 'dark';
    setMode(next);
    document.documentElement.dataset.monoMode = next;
  }, []);
  const toggleMode = useCallback(() => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.monoMode = next;
      try {
        window.localStorage.setItem('mono-mode', next);
      } catch {
        /* storage blocked: the switch still works for this page */
      }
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
          if (entry.isIntersecting) setInverted(true);
          else if (entry.boundingClientRect.top > 0 || entry.boundingClientRect.bottom < 0) {
            setInverted(false);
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

  // The bar follows the theme mode, not the section behind it.
  const surface =
    mode === 'light'
      ? 'bg-[var(--m-paper)]/88 border-[var(--m-line)] text-[var(--m-ink)] shadow-[0_10px_40px_-18px_rgba(20,17,13,0.35)]'
      : 'bg-[#0F1A1A]/70 border-[#20948A]/30 text-[var(--m-ink)] shadow-[0_10px_40px_-15px_rgba(0,0,0,0.8)]';
  const idleItem =
    mode === 'light'
      ? 'text-[var(--m-muted)] hover:text-[var(--m-ink)]'
      : 'text-[var(--m-muted)] hover:text-white';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 sm:top-6">
      <div
        className={`pointer-events-auto flex max-w-full items-center gap-1 rounded-[7px] border px-2 py-2 backdrop-blur-xl transition-colors duration-300 ${surface}`}
      >
        <a
          href="#hero"
          aria-label={`${name} — ${role}`}
          className="mr-1 flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#20948A]/35 bg-[#201014] text-[11px] font-bold tracking-tight"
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
            className="absolute top-0 h-full rounded-[7px] bg-[var(--m-ink)] transition-all duration-300 ease-out motion-reduce:transition-none"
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
                className={`relative z-10 rounded-[7px] px-4 py-2 text-[13px] font-medium transition-colors duration-200 ${
                  active ? 'text-[var(--m-bg)]' : idleItem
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
            className="ml-1 hidden shrink-0 rounded-[7px] bg-[var(--m-ink)] px-4 py-2 text-[13px] font-semibold text-[var(--m-bg)] transition-opacity hover:opacity-85 sm:inline-flex"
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
          className="ml-1 hidden h-9 shrink-0 items-center gap-2 rounded-[7px] border border-[var(--m-line)] px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--m-ink)] transition-colors hover:bg-[var(--m-ink)] hover:text-[var(--m-bg)] sm:inline-flex"
        >
          <span aria-hidden="true" className="text-[13px] leading-none">{mode === 'light' ? '☀' : '☾'}</span>
          {mode === 'light' ? 'Light' : 'Dark'}
        </button>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls="aurora-mobile-nav"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          className={`flex h-9 w-9 items-center justify-center rounded-[7px] border text-sm sm:hidden ${
            inverted ? 'border-black/10' : 'border-[#20948A]/35'
          }`}
        >
          <span aria-hidden="true">{open ? '✕' : '☰'}</span>
        </button>
      </div>

      {open && (
        <div
          id="aurora-mobile-nav"
          className={`pointer-events-auto absolute top-16 left-4 right-4 rounded-3xl border p-4 backdrop-blur-xl sm:hidden ${
            mode === 'light'
              ? 'border-[var(--m-line)] bg-[var(--m-paper)] text-[var(--m-ink)]'
              : 'border-[#20948A]/30 bg-[#0F1A1A]/95 text-[var(--m-ink)]'
          }`}
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`rounded-2xl px-4 py-3 text-sm font-medium ${
                  link.href === activeHref ? 'bg-[var(--m-ink)] text-[var(--m-bg)]' : idleItem
                }`}
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={toggleMode}
              className="mt-2 rounded-2xl border border-[var(--m-line)] px-4 py-3 text-center text-sm font-medium"
            >
              {mode === 'light' ? '☀  Light mode' : '☾  Dark mode'}
            </button>
            {resumeUrl && (
              <a
                href={resumeUrl}
                target={/^https?:/i.test(resumeUrl) || resumeUrl.endsWith('.pdf') ? '_blank' : undefined}
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="mt-2 rounded-2xl bg-[var(--m-ink)] px-4 py-3 text-center text-sm font-semibold text-[var(--m-bg)]"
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

export default MonoNavbar;
