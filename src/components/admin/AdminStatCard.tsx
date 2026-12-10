import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';

interface AdminStatCardProps {
  label: string;
  value: number | string;
  change?: string;
  icon: string;
  description?: string;
  loading?: boolean;
}

export const AdminStatCard: React.FC<AdminStatCardProps> = ({
  label,
  value,
  change,
  icon,
  description,
  loading = false,
}) => {
  return (
    <Card variant="standard" className="bg-[var(--a-panel)] border-white/10 hover:border-[var(--a-accent)]/30 transition-colors">
      <CardContent className="p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono text-[var(--a-muted)] font-medium">{label}</span>
          <div className="w-8 h-8 rounded-lg bg-[var(--a-panel-2)] border border-white/10 flex items-center justify-center text-base" aria-hidden="true">
            {icon}
          </div>
        </div>

        <div>
          {loading ? (
            <div className="h-8 w-16 bg-white/5 rounded animate-pulse" />
          ) : (
            <span className="text-3xl font-extrabold text-[var(--a-ink)] tracking-tight block">
              {value}
            </span>
          )}

          {change && (
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-[11px] font-mono font-medium text-[var(--a-accent-2)]/90">
                {change}
              </span>
            </div>
          )}

          {description && (
            <p className="text-[11px] text-[var(--a-muted-2)] font-mono mt-1">
              {description}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
