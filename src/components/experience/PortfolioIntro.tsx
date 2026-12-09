'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

/**
 * A short welcome that plays once per session before the hero hands over to the
 * visitor: the greeting sits over a thin progress line, then the overlay fades
 * away and the hero runs its staged entrance.
 *
 * It never blocks first paint (the page renders underneath it), it is skipped
 * entirely for reduced motion, and a click or any keypress skips it.
 */
const STORAGE_KEY = 'pf-intro-v1';
const PLAY_MS = 1900;
const FADE_MS = 420;

export const INTRO_EVENT = 'portfolio:intro-complete';
export const INTRO_FLAG = 'intro';

type Phase = 'idle' | 'playing' | 'leaving' | 'done';

export const PortfolioIntro: React.FC = () => {
  const [phase, setPhase] = useState<Phase>('idle');
  const phaseRef = useRef<Phase>('idle');
  const timers = useRef<number[]>([]);

  const finish = useCallback(() => {
    // The hero reveal timers are still pending here, so they are left to run.
    phaseRef.current = 'done';
    setPhase('done');
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // private mode: the intro simply plays again next time
    }
    window.dispatchEvent(new CustomEvent(INTRO_EVENT));
  }, []);

  // Hands over to the hero in three beats: photo, then name, then role. It runs
  // only after the overlay has faded out completely, so the greeting and the
  // hero copy are never legible in the same frame.
  const reveal = useCallback(() => {
    const root = document.documentElement;
    root.dataset[INTRO_FLAG] = 'reveal-1';
    timers.current.push(window.setTimeout(() => (root.dataset[INTRO_FLAG] = 'reveal-2'), 240));
    timers.current.push(window.setTimeout(() => (root.dataset[INTRO_FLAG] = 'reveal-3'), 470));
    // Hold the last stage until its fade has finished, then hand the hero back
    // to its own styles.
    timers.current.push(window.setTimeout(() => delete root.dataset[INTRO_FLAG], 1500));
  }, []);

  const leave = useCallback(() => {
    if (phaseRef.current === 'leaving' || phaseRef.current === 'done') return;
    phaseRef.current = 'leaving';
    document.documentElement.dataset[INTRO_FLAG] = 'leaving';
    setPhase('leaving');
    timers.current.push(window.setTimeout(finish, FADE_MS));
    timers.current.push(window.setTimeout(reveal, FADE_MS + 40));
  }, [finish, reveal]);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      seen = false;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (seen || reduce) {
      finish();
      return;
    }

    document.documentElement.dataset[INTRO_FLAG] = 'playing';
    phaseRef.current = 'playing';
    setPhase('playing');
    timers.current.push(window.setTimeout(leave, PLAY_MS));

    const skip = () => leave();
    window.addEventListener('pointerdown', skip, { once: true });
    window.addEventListener('keydown', skip, { once: true });

    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
      timers.current = [];
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
    };
  }, [finish, leave]);

  if (phase === 'done') return null;

  return (
    <div
      aria-hidden="true"
      data-portfolio-intro
      className="pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#080506]"
    >
      <p className="text-[11px] uppercase tracking-[0.42em] text-[#EDE1E3]">Welcome</p>
      <p className="mt-5 text-center font-display text-[9vw] font-extrabold uppercase leading-[0.95] tracking-tighter text-[#F6EFEF] sm:text-5xl">
        Welcome to my
        <br />
        portfolio
      </p>
      <div className="mt-9 h-px w-56 overflow-hidden rounded-full bg-white/10 sm:w-72">
        <span
          className="block h-full w-full origin-left bg-[#FF2E4D]"
          style={{ animation: `intro-progress ${PLAY_MS}ms linear forwards` }}
        />
      </div>
      <style>{'@keyframes intro-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}'}</style>
    </div>
  );
};

export default PortfolioIntro;
