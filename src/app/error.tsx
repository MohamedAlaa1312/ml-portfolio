'use client';

import React from 'react';
import Link from 'next/link';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  React.useEffect(() => {
    // Log sanitized error information to monitoring if configured
    console.error('[Application Runtime Error]:', error.message);
  }, [error]);

  return (
    <main className="min-h-screen bg-[var(--f-bg)] text-[var(--f-body)] flex items-center justify-center p-6 ">
      <div className="w-full max-w-lg bg-[var(--f-panel)] border border-red-500/20 rounded-2xl p-8 sm:p-10 shadow-2xl relative text-center space-y-6">
        {/* Glow */}
        <div className="absolute inset-0 bg-red-500/5 rounded-2xl blur-2xl pointer-events-none" />

        {/* Code Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-xs font-mono text-red-400">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span>STATUS: 500 // RUNTIME_EXCEPTION</span>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-sans text-[var(--f-text)]">
            An Unexpected Error Occurred
          </h1>
          <p className="text-sm text-[var(--f-body)] leading-relaxed max-w-md mx-auto">
            The application encountered an unexpected runtime state. System diagnostics have been recorded safely.
          </p>
          {error.digest && (
            <p className="text-[10px] font-mono text-[var(--f-body)] pt-1">
              Event Digest: {error.digest}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[var(--f-accent)] hover:bg-[var(--f-accent-hover)] text-[var(--f-accent-ink)] font-semibold text-xs font-mono transition-colors shadow-lg shadow-[var(--f-accent-soft)]"
          >
            ↻ Retry Request
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-transparent hover:bg-[var(--f-accent-soft)] border border-[var(--f-line)] text-[var(--f-body)] hover:text-[var(--f-text)] font-medium text-xs font-mono transition-colors"
          >
            ← Return to Homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
