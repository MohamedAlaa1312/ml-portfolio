import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[var(--f-bg)] text-[var(--f-body)] flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-[var(--f-panel)] border border-[var(--f-line)] rounded-2xl p-8 sm:p-10 shadow-2xl relative text-center space-y-6">
        {/* Ambient Glow */}
        <div className="absolute inset-0 bg-[var(--f-accent-soft)] rounded-2xl blur-2xl pointer-events-none" />

        {/* Code Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--f-accent-soft)] border border-[var(--f-accent-line)] text-xs font-mono text-[var(--f-accent-text)]">
          <span className="w-2 h-2 rounded-full bg-[var(--f-accent)] animate-pulse" />
          <span>STATUS: 404 // RESOURCE_NOT_FOUND</span>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-sans text-[var(--f-text)]">
            Page Not Found
          </h1>
          <p className="text-sm text-[var(--f-body)] leading-relaxed max-w-md mx-auto">
            The requested route or architecture module does not exist in this repository. Verify the URL or return to the main portfolio.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[var(--f-accent)] hover:bg-[var(--f-accent-hover)] text-[var(--f-accent-ink)] font-semibold text-xs font-mono transition-colors shadow-lg"
          >
            ← Return to Portfolio
          </Link>
          <Link
            href="/admin/login"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-transparent hover:bg-[var(--f-accent-soft)] border border-[var(--f-line)] text-[var(--f-body)] hover:text-[var(--f-text)] font-medium text-xs font-mono transition-colors"
          >
            Admin Console
          </Link>
        </div>
      </div>
    </main>
  );
}
