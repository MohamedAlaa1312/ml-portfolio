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
        {/* the real webbing: same gradient, stitched edges and printed name as the hero */}
        <div
          className="relative w-[17px] origin-top"
          style={{
            height: '30vh',
            animation: 'mono-strap 900ms cubic-bezier(.22,1.4,.36,1) both',
            filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.5))',
          }}
        >
          <div
            className="relative h-full w-full overflow-hidden"
            style={{
              background:
                'linear-gradient(90deg,#101416 0%,#1C2426 18%,#243032 44%,#151C1E 56%,#223032 78%,#101416 100%)',
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
            }}
          >
            <div
              className="absolute inset-0 opacity-[0.16]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(45deg, rgba(255,255,255,0.5) 0 1px, transparent 1px 3px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.6) 0 1px, transparent 1px 3px)',
              }}
            />
            <div className="pointer-events-none absolute inset-0 flex justify-center overflow-hidden">
              <span
                className="whitespace-nowrap font-mono uppercase text-[#F0E5D0]/90"
                style={{ writingMode: 'vertical-rl', fontSize: '6.5px', letterSpacing: '0.2em', lineHeight: 1, paddingTop: '12px' }}
              >
                {'MOHAMED ALAA  \u00b7  '.repeat(6)}
              </span>
            </div>
            <div className="absolute inset-y-[3px] left-[12%] w-px bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.42)_0_3px,transparent_3px_7px)]" />
            <div className="absolute inset-y-[3px] right-[12%] w-px bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.42)_0_3px,transparent_3px_7px)]" />
          </div>
        </div>

        <div className="origin-top" style={{ animation: 'mono-swing 1400ms cubic-bezier(.36,.07,.19,.97) 120ms both' }}>
          {/* chrome clip */}
          <div className="relative z-20 -mb-[6px] flex flex-col items-center" aria-hidden="true">
            <div
              className="h-[11px] w-[30px] rounded-t-[6px]"
              style={{
                background: 'linear-gradient(180deg,#CFC7B6 0%,#9A9488 42%,#4A463F 100%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 2px 6px rgba(0,0,0,0.6)',
              }}
            />
            <div
              className="-mt-px h-[13px] w-[23px] rounded-b-[3px]"
              style={{
                background: 'linear-gradient(180deg,#D8CFBD 0%,#9A9284 46%,#4E4A43 100%)',
                boxShadow: 'inset 0 -1px 0 rgba(0,0,0,0.7), inset 1px 0 0 rgba(255,255,255,0.18)',
              }}
            />
          </div>

          {/* the real card face, at intro scale */}
          <div className="relative border border-[#B9A98D] bg-[#EFE4D2] shadow-[0_26px_60px_-26px_rgba(0,0,0,0.8)]">
            <div className="flex justify-center pt-[6px]">
              <span
                className="block h-[5px] w-[28px] rounded-full"
                style={{
                  background: 'linear-gradient(180deg,#8C7A5C 0%,#6B5B41 100%)',
                  boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.5)',
                }}
              />
            </div>
            <div className="flex items-start justify-between gap-2 px-3.5 pt-2.5">
              <div>
                <div className="font-display text-[13px] uppercase leading-none tracking-[0.02em] text-[#1A1613]">Mohamed Alaa</div>
                <div className="mt-1 font-mono text-[7px] uppercase tracking-[0.24em] text-[#6B5B41]">Machine Learning Engineer</div>
              </div>
              <div className="mt-px flex items-center gap-[3px]" aria-hidden="true">
                <span className="h-[7px] w-[7px] rounded-full border border-[#1F6F68]/70 bg-[#1F6F68]/25" />
                <span className="h-[7px] w-[7px] rounded-full border border-[#1A1613]/35" />
                <span className="h-[7px] w-[7px] rounded-full bg-[#1A1613]/75" />
              </div>
            </div>
            <div className="px-3.5 pt-2.5">
              <div className="overflow-hidden border border-[#1A1613]/30 bg-[#E2D4BB] p-[4px]">
                <div className="relative overflow-hidden bg-[#D9C9AE]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/hero-portrait.png"
                    alt=""
                    className="h-[176px] w-full object-cover object-top grayscale contrast-[1.06]"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between px-3.5 pb-3 pt-2 font-mono text-[6.5px] uppercase tracking-[0.2em] text-[#6B5B41]">
              <span>MA-2026-0712</span>
              <span className="flex items-center gap-1 text-[#1F6F68]">
                <span className="h-[4px] w-[4px] rounded-full bg-[#1F6F68]" />
                Open to work
              </span>
            </div>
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
