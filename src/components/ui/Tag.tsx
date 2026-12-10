import React from 'react';

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  interactive?: boolean;
  active?: boolean;
}

export const Tag: React.FC<TagProps> = ({
  interactive = false,
  active = false,
  children,
  className = '',
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center px-2.5 py-1 text-xs font-mono rounded-md border transition-all duration-150 select-none';

  const interactiveClasses = interactive
    ? 'cursor-pointer hover:border-[var(--a-accent)]/50 hover:text-[var(--a-accent-2)]'
    : '';

  const activeClasses = active
    ? 'bg-[var(--a-accent)]/15 border-[var(--a-accent)] text-[var(--a-accent-2)]'
    : 'bg-[var(--a-panel-2)]/70 border-[var(--a-line)] text-[var(--a-ink-3)]';

  return (
    <span
      className={`${baseClasses} ${activeClasses} ${interactiveClasses} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};
