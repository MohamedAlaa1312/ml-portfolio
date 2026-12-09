import type { ThemeTokens } from '../types';

/**
 * Neon beige tokens.
 *
 * A second skin beside the live dark-red theme: warm charcoal base, sand and
 * beige for type, chrome for hardware, and one acid accent that reads neon
 * against the warm neutrals.
 */
export const monochromeTokens: ThemeTokens = {
  colors: {
    bgPrimary: '#0C0A08',
    bgSecondary: '#1A1613',
    surface: '#1F1A15',
    surfaceElevated: '#262019',
    surfaceTranslucent: 'rgba(20,20,22, 0.72)',
    textPrimary: '#F3EADA',
    textSecondary: '#B8AA95',
    textMuted: '#A2937F',
    borderSubtle: 'rgba(255, 255, 255, 0.06)',
    borderDefault: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(255, 255, 255, 0.18)',
    borderFocus: '#D8FF4A',
    accent: '#D8FF4A',
    accentHover: '#E7FF8F',
    accentSecondary: '#EFE4D2',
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
    shadowGlow: '0 0 80px -10px rgba(255,255,255,0.45)',
  },
  motion: {
    fast: '150ms',
    normal: '280ms',
    slow: '520ms',
    intensity: 'smooth',
  },
};
