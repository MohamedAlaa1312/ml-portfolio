import React from 'react';

export type CardVariant = 'standard' | 'elevated' | 'cinematic' | 'translucent' | 'interactive';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

const variantStyles: Record<CardVariant, string> = {
  standard:
    'bg-[var(--a-panel)] border border-[var(--a-line)] shadow-md',
  elevated:
    'bg-[var(--a-panel-2)] border border-[var(--a-line)] shadow-xl',
  cinematic:
    'bg-gradient-to-b from-[var(--a-panel-2)]/90 to-[var(--a-panel)]/95 border border-[var(--a-line)] shadow-2xl backdrop-blur-sm',
  translucent:
    'bg-[var(--a-panel)]/70 backdrop-blur-md border border-[var(--a-line)] shadow-lg',
  interactive:
    'bg-[var(--a-panel)] border border-[var(--a-line)] hover:border-[var(--a-accent)]/50 hover:shadow-[var(--a-accent)]/10 shadow-md hover:-translate-y-1 transition-all duration-200 cursor-pointer',
};

export const Card: React.FC<CardProps> = ({
  variant = 'standard',
  children,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`rounded-2xl overflow-hidden ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <div className={`p-6 pb-3 ${className}`} {...props}>
      {children}
    </div>
  );
};

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <h3
      className={`text-lg md:text-xl font-bold tracking-tight text-[var(--a-ink)] ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
};

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <p className={`text-xs md:text-sm text-[var(--a-muted)] mt-1 leading-relaxed ${className}`} {...props}>
      {children}
    </p>
  );
};

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <div className={`p-6 pt-3 ${className}`} {...props}>
      {children}
    </div>
  );
};

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <div className={`p-6 pt-0 flex items-center gap-4 ${className}`} {...props}>
      {children}
    </div>
  );
};
