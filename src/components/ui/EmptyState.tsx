import React from 'react';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = '📂',
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-12 rounded-2xl bg-[var(--a-panel)] border border-[var(--a-line)] max-w-lg mx-auto ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-[var(--a-panel-2)] border border-[var(--a-line)] flex items-center justify-center text-2xl mb-4 shadow-inner">
        {icon}
      </div>

      <h4 className="text-lg font-bold text-[var(--a-ink)] mb-2">
        {title}
      </h4>

      <p className="text-xs md:text-sm text-[var(--a-muted)] max-w-sm mb-6 leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <Button variant="outline" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
