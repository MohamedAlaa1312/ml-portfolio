'use client';

import React from 'react';
import Link from 'next/link';
import { buttonSizeStyles, buttonVariantStyles } from './Button';
import type { ButtonSize, ButtonVariant } from './Button';

export interface ButtonLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const EXTERNAL_HREF = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

const isExternalHref = (href: string) => EXTERNAL_HREF.test(href) && !href.startsWith('#');

/**
 * Anchor equivalent of `Button`.
 *
 * Navigation belongs in an anchor, so wrapping `<Button>` in `<a>` produced invalid
 * HTML (a button nested inside a link) and two focus stops per control. This renders
 * a single anchor carrying the exact same Button styling.
 */
export const ButtonLink = React.forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  (
    {
      href,
      variant = 'primary',
      size = 'md',
      leftIcon,
      rightIcon,
      children,
      className = '',
      target,
      rel,
      ...props
    },
    ref
  ) => {
    const classes = `inline-flex items-center justify-center font-medium transition-all duration-200 focus-ring cursor-pointer select-none ${buttonVariantStyles[variant]} ${buttonSizeStyles[size]} ${className}`;

    const content = (
      <>
        {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
      </>
    );

    if (isExternalHref(href)) {
      return (
        <a
          ref={ref}
          href={href}
          target={target ?? '_blank'}
          rel={rel ?? 'noopener noreferrer'}
          className={classes}
          {...props}
        >
          {content}
        </a>
      );
    }

    return (
      <Link ref={ref} href={href} target={target} rel={rel} className={classes} {...props}>
        {content}
      </Link>
    );
  }
);

ButtonLink.displayName = 'ButtonLink';
