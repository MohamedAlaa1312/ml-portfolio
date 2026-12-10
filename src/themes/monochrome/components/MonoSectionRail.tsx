'use client';

import React from 'react';

/**
 * The record header every section shares: the section number in the acid accent,
 * a monospaced label, and a petrol hairline that runs to the edge with a metric
 * on the far side. It is the device that makes the page read as one technical
 * document rather than a stack of blocks.
 */
export const MonoSectionRail: React.FC<{
  index: string;
  label: string;
  metric?: string;
  className?: string;
}> = ({ index, label, metric, className = '' }) => (
  <div
    className={`mx-auto flex w-full max-w-[1180px] items-center gap-4 pb-6 font-mono text-[10px] uppercase tracking-[0.32em] text-[var(--m-muted-2)] ${className}`}
  >
    <span className="text-[var(--m-acid)]">{index}</span>
    <span>{label}</span>
    <span
      aria-hidden="true"
      className="h-px flex-1 bg-[linear-gradient(90deg,rgba(32,148,138,0.65),rgba(32,148,138,0.12))]"
    />
    {metric && <span className="hidden text-[var(--m-faint)] sm:inline">{metric}</span>}
  </div>
);

export default MonoSectionRail;
