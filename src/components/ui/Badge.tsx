import React from 'react';

export type BadgeVariant = 'default' | 'accent' | 'gold' | 'crimson' | 'success' | 'outline';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-[var(--a-veil)] text-[var(--a-ink-3)] border-[var(--a-line)]',
  accent: 'bg-[var(--a-accent)]/10 text-[var(--a-accent-2)] border-[var(--a-accent)]/30',
  gold: 'bg-[var(--a-accent-2)]/10 text-[var(--a-accent-2)] border-[var(--a-accent-2)]/30',
  crimson: 'bg-red-500/10 text-red-400 border-red-500/30',
  success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  outline: 'bg-transparent text-[var(--a-muted)] border-[var(--a-line)]',
};

const dotStyles: Record<BadgeVariant, string> = {
  default: 'bg-[var(--a-muted)]',
  accent: 'bg-[var(--a-accent)] animate-pulse',
  gold: 'bg-[var(--a-accent-2)]',
  crimson: 'bg-red-500',
  success: 'bg-emerald-400 animate-pulse',
  outline: 'bg-[var(--a-muted-2)]',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  dot = false,
  children,
  className = '',
  ...props
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium rounded-full border ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotStyles[variant]}`} />}
      <span>{children}</span>
    </span>
  );
};
