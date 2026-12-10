'use client';

import React from 'react';
import Link from 'next/link';
import { applySiteMode, readStoredMode, storeMode, type SiteMode } from '@/lib/site-mode';

interface AdminHeaderProps {
  title?: string;
  subtitle?: string;
  adminEmail?: string;
  onMobileMenuToggle?: () => void;
  mobileMenuOpen?: boolean;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  title = 'Dashboard',
  subtitle = 'Manage your portfolio content and settings.',
  adminEmail = 'Admin',
  onMobileMenuToggle,
  mobileMenuOpen = false,
}) => {
  const emailInitial = adminEmail.slice(0, 1).toUpperCase() || 'A';

  // The console follows the visitor's saved light/dark choice, and can be flipped
  // from here without leaving the page.
  const [mode, setMode] = React.useState<SiteMode>('dark');
  React.useEffect(() => {
    const stored = readStoredMode();
    if (stored) setMode(stored);
  }, []);
  const toggleMode = React.useCallback(() => {
    setMode((prev) => {
      const next: SiteMode = prev === 'light' ? 'dark' : 'light';
      applySiteMode(next);
      storeMode(next);
      return next;
    });
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[var(--a-bg)]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
      {/* Left: Mobile Toggle & Breadcrumb/Title */}
      <div className="flex items-center gap-3">
        {onMobileMenuToggle && (
          <button
            type="button"
            onClick={onMobileMenuToggle}
            aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden p-2 rounded-xl text-[var(--a-ink-3)] hover:text-white hover:bg-white/5 border border-white/10 focus-ring min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
          >
            {mobileMenuOpen ? (
              <span className="text-lg font-mono">✕</span>
            ) : (
              <span className="text-lg font-mono">☰</span>
            )}
          </button>
        )}

        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[var(--a-muted-2)] uppercase tracking-wider">Admin</span>
            <span className="text-xs font-mono text-[var(--a-muted-3)]">/</span>
            <h1 className="text-base sm:text-lg font-bold text-[var(--a-ink)] leading-tight">
              {title}
            </h1>
          </div>
          {subtitle && (
            <p className="text-[11px] text-[var(--a-muted)] font-mono hidden sm:block mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Right: Security Pill & Account Info */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Security Badge */}
        <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>AUTHORIZED</span>
        </div>

        {/* Light / dark switch */}
        <button
          type="button"
          onClick={toggleMode}
          aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          aria-pressed={mode === 'light'}
          title={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--a-veil)] hover:bg-[var(--a-veil-strong)] border border-[var(--a-line)] text-xs font-mono text-[var(--a-ink)] transition-colors"
        >
          <span aria-hidden="true">{mode === 'light' ? '\u2600' : '\u263e'}</span>
          <span>{mode === 'light' ? 'Light' : 'Dark'}</span>
        </button>

        {/* Authenticated Draft Preview */}
        <Link
          href="/admin/preview"
          target="_blank"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--a-accent)]/10 hover:bg-[var(--a-accent)]/20 border border-[var(--a-accent)]/30 text-xs font-mono text-[var(--a-accent-2)] transition-colors"
          title="Open authenticated preview with staged draft changes"
        >
          <span>Preview Draft</span>
          <span>↗</span>
        </Link>

        {/* View Live Public Site */}
        <Link
          href="/"
          target="_blank"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-[var(--a-ink-3)] hover:text-white transition-colors"
          title="Open live public portfolio"
        >
          <span>Live Site</span>
          <span>↗</span>
        </Link>

        {/* Admin User Pill */}
        <div className="flex items-center gap-2.5 pl-2 sm:pl-3 sm:border-l sm:border-white/10">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[var(--a-accent-3)] to-[var(--a-accent-2)] text-black font-bold text-xs flex items-center justify-center shadow-md shadow-[var(--a-accent)]/20">
            {emailInitial}
          </div>
          <div className="hidden sm:block text-left">
            <span className="block text-xs font-bold text-[var(--a-ink-2)] leading-tight max-w-[140px] truncate">
              {adminEmail}
            </span>
            <span className="block text-[10px] text-[var(--a-accent)]/90 font-mono">Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
};
