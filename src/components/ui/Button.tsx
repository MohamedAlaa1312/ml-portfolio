import React, { forwardRef } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const buttonVariantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--a-accent)] hover:bg-[#D97706] active:bg-[#B45309] text-[var(--a-bg)] shadow-md shadow-[var(--a-accent)]/20 border border-[var(--a-accent-2)]/30',
  secondary:
    'bg-[var(--a-field)] hover:bg-[#232D45] active:bg-[var(--a-panel-2)] text-[var(--a-ink)] border border-[var(--a-line)] hover:border-[var(--a-line-strong)]',
  ghost:
    'bg-transparent hover:bg-[var(--a-veil)] active:bg-[var(--a-veil-strong)] text-[var(--a-ink-3)] hover:text-[var(--a-ink)] border border-transparent',
  outline:
    'bg-transparent hover:bg-[var(--a-accent)]/10 active:bg-[var(--a-accent)]/20 text-[var(--a-accent-2)] border border-[var(--a-accent)]/30 hover:border-[var(--a-accent)]/60',
  destructive:
    'bg-[#DC2626] hover:bg-[#B91C1C] active:bg-[#991B1B] text-white shadow-md shadow-red-500/20 border border-red-500/30',
};

export const buttonSizeStyles: Record<ButtonSize, string> = {
  sm: 'text-xs px-3 py-2 min-h-[36px] gap-1.5 rounded-lg',
  md: 'text-sm px-5 py-2.5 min-h-[44px] gap-2 rounded-xl',
  lg: 'text-base px-6 py-3.5 min-h-[50px] gap-2.5 rounded-xl font-semibold',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      className = '',
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={`inline-flex items-center justify-center font-medium transition-all duration-200 focus-ring cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none ${buttonVariantStyles[variant]} ${buttonSizeStyles[size]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
        ) : (
          leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
