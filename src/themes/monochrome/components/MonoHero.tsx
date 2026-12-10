'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { ThemeHeroProps } from '../../types';

/**
 * Monochrome hero: the identity card on a lanyard. The card hangs from a clip
 * at the top of the frame and swings like a real badge being let go: the
 * entrance swing is damped, so each pass is smaller than the last, and after a
 * few seconds the card comes to rest hanging straight and stays there. Strap
 * and card are a single rigid chain, so they can never separate, and the rest
 * position is the same one reduced-motion users see.
 */
const REST_LEN_DESKTOP = 226; // px of webbing at rest: a long drop, so it swings slow and wide
const REST_LEN_MOBILE = 112; // shorter on phones so the card still lands inside the fold
const SWING_AMPLITUDE = 0.17; // radians each way: about 10 degrees, the arc of a real badge
const SWING_PERIOD = 3.4; // seconds for one full swing, left to right and back
const SETTLE_MS = 6500; // entrance swing only: after this the badge is still
const DAMPING = 1.8; // how fast the swings die down; higher settles sooner

export const MonoHero: React.FC<ThemeHeroProps> = ({ content, settings }) => {
  const name = settings?.hero_title || settings?.name || 'Mohamed Alaa';
  const role = (settings?.professional_title || 'Machine Learning Engineer').toUpperCase();
  const summary = content?.summary || settings?.bio || '';
  const cmsPortrait = settings?.profile_image_url || settings?.profile_image || '/images/profile.jpg';
  const [cutoutMissing, setCutoutMissing] = useState(false);
  // Background glow variant: teal/petrol by default, terracotta via ?bg=terracotta.
  const [glow, setGlow] = useState<'teal' | 'terracotta'>('teal');
  useEffect(() => {
    const bg = new URLSearchParams(window.location.search).get('bg');
    if (bg === 'terracotta' || bg === 'teal') setGlow(bg);
  }, []);
  const glowLayers =
    glow === 'terracotta'
      ? 'radial-gradient(58% 48% at 74% 10%, rgba(196,88,52,0.30), transparent 66%), radial-gradient(46% 40% at 10% 84%, rgba(216,255,74,0.06), transparent 70%)'
      : 'radial-gradient(58% 48% at 74% 10%, rgba(32,148,138,0.26), transparent 66%), radial-gradient(46% 40% at 10% 84%, rgba(216,255,74,0.07), transparent 70%)';
  const portrait = cutoutMissing ? cmsPortrait : '/images/hero-portrait.png';
  // Lanyard print: the name repeated down the webbing, like a real event strap.
  const strapPrint = `${name.toUpperCase()}  \u00b7  `.repeat(4);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const strapBoxRef = useRef<HTMLDivElement | null>(null);
  const strapInnerRef = useRef<HTMLDivElement | null>(null);
  const state = useRef({ angle: 0, len: REST_LEN_DESKTOP });

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const restLen = window.innerWidth < 640 ? REST_LEN_MOBILE : REST_LEN_DESKTOP;

    // The rest pose, used both by reduced motion and by the end of the swing:
    // the strap straight down, the card hanging on the end of it with the
    // webbing running into the punch slot.
    const setRest = () => {
      if (strapBoxRef.current) {
        strapBoxRef.current.style.height = `${restLen + 8}px`;
        strapBoxRef.current.style.transform = 'rotate(0rad)';
      }
      if (cardRef.current) {
        cardRef.current.style.transform = `translate(-50%, ${restLen}px)`;
        cardRef.current.style.setProperty('--sheen', '50%');
        cardRef.current.style.setProperty('--tilt', '0px');
      }
    };

    if (reduce) {
      setRest();
      return;
    }

    state.current.len = restLen;
    let raf = 0;
    const started = performance.now();

    // A badge being let go: one pendulum that loses energy on every pass, then
    // hangs still. The envelope reaches exactly zero at SETTLE_MS, so the last
    // movement eases out to nothing instead of stopping mid-arc, and the frame
    // loop ends there. Nothing follows the pointer and nothing is draggable.
    const tick = (now: number) => {
      const t = (now - started) / 1000;
      const total = SETTLE_MS / 1000;
      if (t >= total) {
        setRest();
        return;
      }
      const env = Math.pow(1 - t / total, DAMPING);
      const w = (2 * Math.PI) / SWING_PERIOD;
      const angle = env * (SWING_AMPLITUDE * Math.sin(w * t) + 0.03 * Math.sin(w * 0.37 * t + 1.2));
      state.current.angle = angle;

      // One rigid chain: the strap runs from the pinned clip at the top to the
      // card's punch slot, and the card hangs along that same line. One angle,
      // one length, so the strap and the card can never separate.
      const side = restLen * Math.sin(angle);
      const drop = restLen * Math.cos(angle);
      if (strapBoxRef.current) {
        strapBoxRef.current.style.height = `${restLen + 8}px`;
        strapBoxRef.current.style.transform = `rotate(${angle.toFixed(4)}rad)`;
      }
      if (cardRef.current) {
        cardRef.current.style.transform = `translate(-50%, 0) translate(${side.toFixed(1)}px, ${drop.toFixed(1)}px) rotate(${angle.toFixed(4)}rad)`;
        cardRef.current.style.setProperty('--sheen', `${(50 + angle * 110).toFixed(1)}%`);
        cardRef.current.style.setProperty('--tilt', `${(angle * 3.2).toFixed(2)}px`);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section
      id="hero"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden px-5 pt-24 pb-12 sm:px-8 lg:px-12"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage: 'linear-gradient(to right, rgba(243,234,218,0.07) 1px, transparent 1px)',
          backgroundSize: 'calc(100% / 6) 100%',
        }}
      />
      {/* warm beige bloom: the page is warm, not grey */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: glowLayers }}
      />

      <div className="mx-auto flex w-full max-w-[1180px] items-baseline justify-between border-b border-[#20948A]/35 pb-3 font-mono text-[10px] uppercase tracking-[0.34em] text-[var(--m-faint)]">
        <span>
          <span className="text-[var(--m-acid)]">01</span> — Identity
        </span>
        <span className="hidden sm:inline">Pass / 2026</span>
      </div>

      <div className="mx-auto grid w-full max-w-[1180px] flex-1 items-start gap-10 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-12 lg:pt-10">
        <div className="order-2 lg:order-1">
          <h1
            className="font-display uppercase text-[var(--m-ink)]"
            style={{ fontSize: 'clamp(2.6rem, 6.6vw, 5.4rem)', lineHeight: 0.86, letterSpacing: '-0.04em', fontWeight: 800 }}
          >
            {name}
          </h1>
          <div className="mt-5 border-t border-[var(--m-line)] pt-3 font-mono text-[10px] uppercase tracking-[0.3em] text-[#B0A18C]">
            {role}
          </div>
          {summary && (
            <p className="mt-6 max-w-[44ch] text-[13.5px] leading-[1.75] text-[var(--m-muted-2)]">{summary}</p>
          )}
          <div className="mt-8 flex flex-wrap items-stretch gap-2 font-mono text-[10px] uppercase tracking-[0.24em]">
            <a href="#projects" className="group inline-flex items-center gap-3 border border-[var(--m-ink)] bg-[var(--m-ink)] px-5 py-3 text-[var(--m-bg)] transition-colors hover:bg-transparent hover:text-[var(--m-ink)]">
              View Projects
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </a>
            {settings?.resume_url && (
              <a
                href={settings.resume_url}
                target={/^https?:/i.test(settings.resume_url) || settings.resume_url.endsWith('.pdf') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 border border-[var(--m-line)] px-5 py-3 text-[var(--m-ink-2)] transition-colors hover:border-[var(--m-ink)] hover:text-[var(--m-ink)]"
              >
                View CV
              </a>
            )}
          </div>
        </div>

        {/* The badge: a thin, long lanyard out of the top of the frame, then the card */}
        <div className="order-1 flex justify-center lg:order-2 lg:justify-end">
          <div
            className="relative flex w-full max-w-[360px] flex-col items-center"
            style={{ perspective: '1100px', minHeight: '422px' }}
          >
            {/* lanyard webbing: thin, long, with the name printed down its face */}
            <div
              ref={strapBoxRef}
              aria-hidden="true"
              className="relative"
              style={{ height: '226px', width: '17px', transformOrigin: 'top center' }}
            >
              <div
                ref={strapInnerRef}
                className="absolute left-1/2 top-0 h-full origin-top"
                style={{
                  width: '100%',
                  transform:
                    'translateX(calc(-50% + var(--strap-shift, 0px))) rotate(var(--strap-angle, 0deg))',
                  filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.55))',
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
                  {/* woven face */}
                  <div
                    className="absolute inset-0 opacity-[0.16]"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(45deg, rgba(255,255,255,0.5) 0 1px, transparent 1px 3px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.6) 0 1px, transparent 1px 3px)',
                    }}
                  />
                  {/* printed name running down the webbing */}
                  <div className="pointer-events-none absolute inset-0 flex justify-center overflow-hidden">
                    <span
                      className="whitespace-nowrap font-mono uppercase text-[#F0E5D0]/90"
                      style={{
                        writingMode: 'vertical-rl',
                        fontSize: '6.5px',
                        letterSpacing: '0.2em',
                        lineHeight: 1,
                        paddingTop: '12px',
                        textShadow: '0 0 1px rgba(0,0,0,0.6)',
                      }}
                    >
                      {strapPrint}
                    </span>
                  </div>
                  {/* stitched edges */}
                  <div className="absolute inset-y-[3px] left-[12%] w-px bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.42)_0_3px,transparent_3px_7px)]" />
                  <div className="absolute inset-y-[3px] right-[12%] w-px bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.42)_0_3px,transparent_3px_7px)]" />
                </div>
              </div>
            </div>

            <div
              ref={cardRef}
              data-mono-card
              className="pointer-events-none absolute left-1/2 top-0 w-[238px] origin-top will-change-transform sm:w-[252px]"
              style={{ transformOrigin: '50% 0%', transform: 'translate(-50%, 226px)' }}
            >
              {/* metal grip: barrel, jaw and rivet, biting the punch slot */}
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-[-13px] z-20 flex h-[26px] w-[38px] -translate-x-1/2 flex-col items-center"
              >
                <div
                  className="h-[11px] w-[30px] rounded-t-[6px]"
                  style={{
                    background: 'linear-gradient(180deg,#CFC7B6 0%,#9A9488 42%,#4A463F 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 2px 6px rgba(0,0,0,0.6)',
                  }}
                />
                <div
                  className="mt-[1px] h-[13px] w-[23px] rounded-b-[3px]"
                  style={{
                    background: 'linear-gradient(180deg,#D8CFBD 0%,#9A9284 46%,#4E4A43 100%)',
                    boxShadow: 'inset 0 -1px 0 rgba(0,0,0,0.7), inset 1px 0 0 rgba(255,255,255,0.18)',
                  }}
                />
                <span
                  className="absolute left-1/2 top-[8px] h-[3px] w-[3px] -translate-x-1/2 rounded-full"
                  style={{ background: 'radial-gradient(circle at 35% 30%,#FFF7E8,#8C8477)' }}
                />
              </div>

              {/* printed photo ID on warm cream stock */}
              <div className="relative border border-[#B9A98D] bg-[var(--m-paper)] shadow-[0_26px_60px_-28px_rgba(0,0,0,0.85)]">
                {/* punch slot: the exact point the strap ends at */}
                <div aria-hidden="true" className="flex justify-center pt-[6px]">
                  <span
                    className="block h-[5px] w-[28px] rounded-full"
                    style={{
                      background: 'linear-gradient(180deg,#8C7A5C 0%,#6B5B41 100%)',
                      boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.5)',
                    }}
                  />
                </div>

                {/* two small lines, and the tiny icons in the corner */}
                <div className="flex items-start justify-between gap-2 px-3.5 pt-2.5">
                  <div>
                    <div className="font-display text-[13px] uppercase leading-none tracking-[0.02em] text-[#1A1613]">
                      {name}
                    </div>
                    <div className="mt-1 font-mono text-[7px] uppercase tracking-[0.24em] text-[#6B5B41]">{role}</div>
                  </div>
                  <div className="mt-[1px] flex items-center gap-[3px]" aria-hidden="true">
                    <span className="h-[7px] w-[7px] rounded-full border border-[#1F6F68]/70 bg-[#1F6F68]/25" />
                    <span className="h-[7px] w-[7px] rounded-full border border-[var(--m-bg)]/35" />
                    <span className="h-[7px] w-[7px] rounded-full bg-[var(--m-bg)]/75" />
                  </div>
                </div>

                {/* framed photo */}
                <div className="px-3.5 pt-2.5">
                  <div className="overflow-hidden border border-[var(--m-bg)]/30 bg-[#E2D4BB] p-[4px]">
                    <div className="relative overflow-hidden bg-[#D9C9AE]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={portrait}
                        alt={`Portrait of ${settings?.name || 'Mohamed Alaa'}`}
                        width={627}
                        height={1096}
                        onError={() => setCutoutMissing(true)}
                        className="h-[clamp(148px,23vh,198px)] w-full object-cover object-top grayscale contrast-[1.06]"
                        style={{ transform: 'translateY(var(--tilt, 0px)) scale(1.05)' }}
                      />
                      {/* sheen that travels with the swing */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 mix-blend-screen opacity-25"
                        style={{
                          background:
                            'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.55) 46%, transparent 62%)',
                          backgroundSize: '220% 100%',
                          backgroundPosition: 'var(--sheen, 50%) 0',
                        }}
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
        </div>
      </div>

      <a
        href="#about"
        className="mx-auto mt-8 inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.34em] text-[var(--m-faint)] transition-colors hover:text-[var(--m-ink)]"
      >
        <span aria-hidden="true" className="block h-8 w-px bg-[var(--m-line)]" />
        Scroll
      </a>
    </section>
  );
};

export default MonoHero;
