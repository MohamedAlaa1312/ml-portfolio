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
    ? 'cursor-pointer hover:border-[#E01B3C]/50 hover:text-[#FF2E4D]'
    : '';

  const activeClasses = active
    ? 'bg-[#E01B3C]/15 border-[#E01B3C] text-[#FF2E4D]'
    : 'bg-[#201014]/70 border-white/10 text-[#D9CACC]';

  return (
    <span
      className={`${baseClasses} ${activeClasses} ${interactiveClasses} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};
