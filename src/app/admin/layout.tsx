import React from 'react';
import { ThemeService } from '@/themes';
import type { ThemeDefinition } from '@/themes';

/**
 * Admin shell theme bridge.
 *
 * The console reads the same stored setting as the public site
 * (site_settings.active_theme) and exposes the active theme's colours to the
 * admin components as CSS custom properties, so picking a style in
 * /admin/themes changes the console and the public site together.
 */

function hexToRgbTriplet(value: string): string | null {
  const match = /^#([0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return null;
  const int = parseInt(match[1], 16);
  return `${(int >> 16) & 255} ${(int >> 8) & 255} ${int & 255}`;
}

function themeVariables(theme: ThemeDefinition): React.CSSProperties {
  const c = theme.tokens.colors;
  const vars: Record<string, string> = {
    '--admin-bg': c.bgPrimary,
    '--admin-surface': c.surface,
    '--admin-surface-elev': c.surfaceElevated,
    '--admin-text': c.textPrimary,
    '--admin-text-2': c.textSecondary,
    '--admin-muted': c.textMuted,
    '--admin-accent': c.accentHover,
    '--admin-accent-fill': c.accent,
    '--admin-accent-deep': c.surface,
    '--admin-border': c.borderDefault,
  };

  // RGB triplets so the console can tint a colour with an opacity modifier.
  for (const [name, value] of [
    ['--admin-accent-rgb', c.accentHover],
    ['--admin-accent-fill-rgb', c.accent],
    ['--admin-accent-deep-rgb', c.surface],
    ['--admin-text-rgb', c.textPrimary],
  ] as const) {
    const triplet = hexToRgbTriplet(value);
    if (triplet) vars[name] = triplet;
  }

  return vars as React.CSSProperties;
}

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const theme = await ThemeService.getActiveTheme();

  return (
    <div
      data-admin-theme={theme.id}
      style={themeVariables(theme)}
      className="min-h-screen"
    >
      {children}
    </div>
  );
}
