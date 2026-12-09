import type { ThemeTokens } from '../types';

/**
 * Aurora Blue tokens.
 *
 * Colours are the values measured from the reference design the owner asked us to
 * match: a near-black blue base, a single saturated blue accent, an off-white
 * display colour and one light section used for the projects carousel.
 */
export const auroraBlueTokens: ThemeTokens = {
  colors: {
    bgPrimary: '#050510',
    bgSecondary: '#0B0B1C',
    surface: '#0D0D22',
    surfaceElevated: '#141433',
    surfaceTranslucent: 'rgba(13, 13, 34, 0.72)',
    textPrimary: '#F0F0FF',
    textSecondary: '#C0C0DC',
    textMuted: '#8B8BAD',
    borderSubtle: 'rgba(255, 255, 255, 0.06)',
    borderDefault: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(255, 255, 255, 0.18)',
    borderFocus: '#3C84F6',
    accent: '#2C67ED',
    accentHover: '#3C84F6',
    accentSecondary: '#3C84F6',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
  },
  typography: {
    display: 'font-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-extrabold uppercase tracking-tight leading-[0.86]',
    h1: 'text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight',
    h2: 'text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight',
    h3: 'text-xl sm:text-2xl font-bold tracking-tight',
    h4: 'text-lg font-bold',
    bodyLarge: 'text-lg leading-relaxed',
    body: 'text-base leading-relaxed',
    bodySmall: 'text-sm leading-relaxed',
    caption: 'text-xs',
    label: 'text-xs uppercase tracking-[0.18em]',
    navigation: 'text-sm font-medium',
    button: 'text-sm font-semibold',
    metadata: 'text-xs font-mono',
  },
  spacing: {
    xs: '0.5rem',
    sm: '0.75rem',
    md: '1.25rem',
    lg: '2rem',
    xl: '3rem',
    '2xl': '4rem',
    '3xl': '6rem',
    '4xl': '8rem',
  },
  shape: {
    radiusSm: '0.5rem',
    radiusMd: '0.75rem',
    radiusLg: '1.25rem',
    radiusXl: '1.75rem',
    radiusFull: '9999px',
    shadowSm: '0 1px 2px rgba(0,0,0,0.4)',
    shadowMd: '0 12px 30px -12px rgba(0,0,0,0.65)',
    shadowLg: '0 30px 60px -20px rgba(0,0,0,0.75)',
    shadowGlow: '0 0 80px -10px rgba(44,103,237,0.45)',
  },
  motion: {
    fast: '150ms',
    normal: '280ms',
    slow: '520ms',
    intensity: 'smooth',
  },
};
