'use client';

import React, { useEffect, useState } from 'react';

/**
 * Monochrome intro: the badge drop. Instead of an overlay that fades and hands
 * over, the lanyard clip drops into frame, the strap snaps taut, the card swings
 * through two arcs and settles, then the curtain lifts as a hard wipe from the
 * bottom edge. Runs once per session, respects reduced motion, and removes
 * itself so it can never trap the page.
 */
const KEY = 'mono-intro-seen';

export const MonoIntro: React.FC = () => {
  const [phase, setPhase] = useState<'idle' | 'run' | 'lift' | 'gone'>('idle');
  // Assembly stages, shown as a rail that fills: the badge is physically being
  // put together, so the wait reads as progress rather than a spinner.
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(KEY) === '1';
    } catch {
      seen = false;
    }
    // The page boots with data-intro='playing' so the shared hero reveal styles
    // stay hidden; this theme owns its own entrance, so hand the hero over
    // immediately in every path, including the skip paths.
    const revealHero = () => {
      document.documentElement.dataset.intro = 'reveal-3';
    };

    if (reduce || seen) {
      revealHero();
      setPhase('gone');
      return;
    }
    try {
      window.sessionStorage.setItem(KEY, '1');
    } catch {
      /* storage blocked: show it anyway */
    }
    const a = window.setTimeout(() => setPhase('run'), 40);
    const s1 = window.setTimeout(() => setStage(1), 240);
    const s2 = window.setTimeout(() => setStage(2), 820);
    const s3 = window.setTimeout(() => setStage(3), 1420);
    const b = window.setTimeout(() => {
      revealHero();
      setPhase('lift');
    }, 1750);
    const c = window.setTimeout(() => setPhase('gone'), 2500);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
      window.clearTimeout(c);
      window.clearTimeout(s1);
      window.clearTimeout(s2);
      window.clearTimeout(s3);
    };
  }, []);

  if (phase === 'gone' || phase === 'idle') return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[var(--m-bg)]"
      style={{
        clipPath: phase === 'lift' ? 'inset(0 0 100% 0)' : 'inset(0 0 0 0)',
        transition: 'clip-path 720ms cubic-bezier(.76,0,.24,1)',
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: 'calc(100% / 6) 100%',
        }}
      />
      <div className="relative flex flex-col items-center">
        <div
          className="h-[38vh] w-[2px] bg-[repeating-linear-gradient(to_bottom,rgba(242,242,243,0.8)_0_6px,rgba(242,242,243,0.3)_6px_12px)]"
          style={{
            transformOrigin: 'top center',
            animation: 'mono-strap 900ms cubic-bezier(.22,1.4,.36,1) both',
          }}
        />
        <div
          className="origin-top"
          style={{ animation: 'mono-swing 1400ms cubic-bezier(.36,.07,.19,.97) 120ms both' }}
        >
          <div className="h-2 w-8 rounded-b-[2px] border border-white/40 bg-[#15151A]" />
          <div className="mt-1 flex h-[190px] w-[150px] flex-col justify-between border border-[#B9A98D] bg-[#EFE4D2] px-3 py-3 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.7)]">
            <span className="font-mono text-[8px] uppercase tracking-[0.3em] text-[#6B5B41]">Pass</span>
            <span className="font-display text-[13px] uppercase leading-tight tracking-[-0.01em] text-[#1A1613]">
              Mohamed
              <br />
              Alaa
            </span>
            <span className="font-mono text-[8px] uppercase tracking-[0.26em] text-[#6B5B41]">ML / AI</span>
          </div>
        </div>
      </div>
      {/* assembly rail: four beats, filled as each one lands */}
      <div className="absolute inset-x-0 bottom-10 flex flex-col items-center gap-3 px-6">
        <div className="flex w-full max-w-[320px] items-center justify-between font-mono text-[8px] uppercase tracking-[0.28em] text-[var(--m-faint)]">
          {['Strap', 'Clip', 'Card', 'Ready'].map((label, i) => (
            <span key={label} className={i < stage ? 'text-[var(--m-ink)]' : undefined}>
              {label}
            </span>
          ))}
        </div>
        <div className="h-px w-full max-w-[320px] bg-[var(--m-line-soft)]">
          <div
            className="h-px bg-[var(--m-petrol)] transition-all duration-500 ease-out"
            style={{ width: `${(stage / 3) * 100}%` }}
          />
        </div>
      </div>
      <style jsx>{`
        @keyframes mono-strap {
          from { transform: scaleY(0); opacity: 0; }
          to { transform: scaleY(1); opacity: 1; }
        }
        @keyframes mono-swing {
          0% { transform: rotate(-9deg); opacity: 0; }
          18% { opacity: 1; }
          38% { transform: rotate(6deg); }
          58% { transform: rotate(-3.4deg); }
          76% { transform: rotate(1.6deg); }
          90% { transform: rotate(-0.6deg); }
          100% { transform: rotate(0deg); }
        }
      `}</style>
    </div>
  );
};

export default MonoIntro;
