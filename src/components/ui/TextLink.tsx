import React from 'react';
import Link from 'next/link';

export interface TextLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  isExternal?: boolean;
  variant?: 'amber' | 'subtle' | 'muted';
}

export const TextLink: React.FC<TextLinkProps> = ({
  href,
  children,
  isExternal = false,
  variant = 'amber',
  className = '',
  ...props
}) => {
  const variantStyles = {
    amber: 'text-[#FF2E4D] hover:text-[#FF2E4D] underline-offset-4 hover:underline',
    subtle: 'text-[#EDE3E4] hover:text-[#FF2E4D] underline-offset-4 hover:underline',
    muted: 'text-[#B09EA1] hover:text-[#EDE3E4] underline-offset-4 hover:underline',
  };

  const content = (
    <>
      <span>{children}</span>
      {isExternal && (
        <span className="inline-block ml-1 text-xs opacity-70">↗</span>
      )}
    </>
  );

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center transition-colors focus-ring rounded ${variantStyles[variant]} ${className}`}
        {...props}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={`inline-flex items-center transition-colors focus-ring rounded ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {content}
    </Link>
  );
};
