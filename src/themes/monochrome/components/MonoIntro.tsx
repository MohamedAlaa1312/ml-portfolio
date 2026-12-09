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
    const b = window.setTimeout(() => {
      revealHero();
      setPhase('lift');
    }, 1750);
    const c = window.setTimeout(() => setPhase('gone'), 2500);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
      window.clearTimeout(c);
    };
  }, []);

  if (phase === 'gone' || phase === 'idle') return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#070709]"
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
          <div className="mt-1 flex h-[190px] w-[150px] flex-col justify-between border border-white/25 bg-[#0C0C10] px-3 py-3">
            <span className="font-mono text-[8px] uppercase tracking-[0.3em] text-[#6E6E77]">Pass</span>
            <span className="font-display text-[13px] uppercase leading-tight tracking-[-0.01em] text-[#F2F2F3]">
              Mohamed
              <br />
              Alaa
            </span>
            <span className="font-mono text-[8px] uppercase tracking-[0.26em] text-[#6E6E77]">ML / AI</span>
          </div>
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
