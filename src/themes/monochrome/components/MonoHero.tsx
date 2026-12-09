'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { ThemeHeroProps } from '../../types';

/**
 * Monochrome hero: the identity card on a lanyard. The card hangs from a clip
 * at the top of the frame and behaves like a physical pendulum: pointer
 * movement and scroll velocity feed it torque, and it swings back through
 * itself and settles instead of snapping to a fixed tilt. Touch devices get
 * scroll-driven motion plus a slow idle sway; reduced-motion users get the card
 * hanging still.
 */
const K = 26; // spring stiffness toward the driven target angle
const C = 2.15; // damping: under-damped enough to overshoot once, then settle
const MAX_ANGLE = 0.5; // radians, hard stop so the card never flips

export const MonoHero: React.FC<ThemeHeroProps> = ({ content, settings }) => {
  const name = settings?.hero_title || settings?.name || 'Mohamed Alaa';
  const role = (settings?.professional_title || 'Machine Learning Engineer').toUpperCase();
  const summary = content?.summary || settings?.bio || '';
  const cmsPortrait = settings?.profile_image_url || settings?.profile_image || '/images/profile.jpg';
  const [cutoutMissing, setCutoutMissing] = useState(false);
  const portrait = cutoutMissing ? cmsPortrait : '/images/hero-portrait.png';

  const cardRef = useRef<HTMLDivElement | null>(null);
  const state = useRef({ angle: 0, vel: 0, target: 0, pointer: 0, scrollImpulse: 0 });

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let raf = 0;
    let last = performance.now();
    let idle = 0;

    const onMove = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth - 0.5; // -0.5 .. 0.5
      state.current.pointer = x * MAX_ANGLE * 1.35;
    };
    const onLeave = () => {
      state.current.pointer = 0;
    };
    let lastScroll = window.scrollY;
    const onScroll = () => {
      const dy = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      // Scroll speed kicks the card; clamped so a flick cannot spin it.
      state.current.scrollImpulse = Math.max(-1.4, Math.min(1.4, dy / 90));
    };

    if (fine) {
      window.addEventListener('mousemove', onMove, { passive: true });
      window.addEventListener('mouseout', onLeave, { passive: true });
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      idle += dt;
      const s = state.current;
      // On touch there is no pointer: a slow sway keeps it alive, and scroll
      // impulses still push it.
      const idleSway = fine ? 0 : Math.sin(idle * 1.15) * 0.055;
      s.target = s.pointer + idleSway + s.scrollImpulse * 0.22;
      s.scrollImpulse *= 0.9;
      // Pendulum: angular acceleration toward the target minus damping.
      const accel = K * (s.target - s.angle) - C * s.vel;
      s.vel += accel * dt;
      s.angle += s.vel * dt;
      if (s.angle > MAX_ANGLE) {
        s.angle = MAX_ANGLE;
        s.vel *= -0.35;
      }
      if (s.angle < -MAX_ANGLE) {
        s.angle = -MAX_ANGLE;
        s.vel *= -0.35;
      }
      if (cardRef.current) {
        cardRef.current.style.transform = `rotate(${s.angle.toFixed(4)}rad)`;
        // The strap leans a fraction of the card angle, like real webbing.
        cardRef.current.style.setProperty('--strap-shift', `${(s.angle * 14).toFixed(2)}px`);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseout', onLeave);
      window.removeEventListener('scroll', onScroll);
    };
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
          backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: 'calc(100% / 6) 100%',
        }}
      />

      <div className="mx-auto flex w-full max-w-[1180px] items-baseline justify-between border-b border-white/15 pb-3 font-mono text-[10px] uppercase tracking-[0.34em] text-[#7C7C85]">
        <span>01 — Identity</span>
        <span className="hidden sm:inline">Pass / 2026</span>
      </div>

      <div className="mx-auto grid w-full max-w-[1180px] flex-1 items-start gap-10 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-12 lg:pt-10">
        <div className="order-2 lg:order-1">
          <h1
            className="font-display uppercase text-[#F2F2F3]"
            style={{ fontSize: 'clamp(2.6rem, 6.6vw, 5.4rem)', lineHeight: 0.86, letterSpacing: '-0.04em', fontWeight: 800 }}
          >
            {name}
          </h1>
          <div className="mt-5 border-t border-white/20 pt-3 font-mono text-[10px] uppercase tracking-[0.3em] text-[#9C9CA5]">
            {role}
          </div>
          {summary && (
            <p className="mt-6 max-w-[44ch] text-[13.5px] leading-[1.75] text-[#8E8E97]">{summary}</p>
          )}
          <div className="mt-8 flex flex-wrap items-stretch gap-2 font-mono text-[10px] uppercase tracking-[0.24em]">
            <a href="#projects" className="group inline-flex items-center gap-3 border border-[#F2F2F3] bg-[#F2F2F3] px-5 py-3 text-[#08080A] transition-colors hover:bg-transparent hover:text-[#F2F2F3]">
              View Projects
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </a>
            {settings?.resume_url && (
              <a
                href={settings.resume_url}
                target={/^https?:/i.test(settings.resume_url) || settings.resume_url.endsWith('.pdf') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 border border-white/25 px-5 py-3 text-[#D6D6DA] transition-colors hover:border-[#F2F2F3] hover:text-[#F2F2F3]"
              >
                View CV
              </a>
            )}
          </div>
        </div>

        {/* The badge: strap from the top of the frame, clip, then the card */}
        <div className="order-1 flex justify-center lg:order-2 lg:justify-end">
          <div className="relative flex w-full max-w-[340px] flex-col items-center" style={{ perspective: '900px' }}>
            {/* lanyard webbing */}
            <div aria-hidden="true" className="relative h-24 w-full sm:h-28">
              <div
                className="absolute left-1/2 top-0 h-full w-[3px] -translate-x-1/2 bg-[repeating-linear-gradient(to_bottom,rgba(242,242,243,0.85)_0_6px,rgba(242,242,243,0.35)_6px_12px)]"
                style={{ transform: 'translateX(calc(-50% + var(--strap-shift, 0px)))' }}
              />
            </div>
            <div
              ref={cardRef}
              data-mono-card
              className="relative w-full origin-top will-change-transform"
              style={{ transformOrigin: '50% 0%' }}
            >
              {/* clip */}
              <div aria-hidden="true" className="mx-auto -mt-[2px] h-3 w-10 rounded-b-[3px] border border-white/40 bg-[#15151A]" />
              <div className="mt-1 border border-white/20 bg-[#0B0B0E] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
                <div className="flex items-center justify-between border-b border-white/12 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.28em] text-[#6E6E77]">
                  <span>Visitor</span>
                  <span>2026</span>
                </div>
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#101014]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={portrait}
                    alt={`Portrait of ${settings?.name || 'Mohamed Alaa'}`}
                    width={627}
                    height={1096}
                    onError={() => setCutoutMissing(true)}
                    className="h-full w-full object-cover object-top grayscale contrast-[1.05]"
                  />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(8,8,10,0.85),transparent_55%)]" />
                </div>
                <div className="px-4 pb-4 pt-3">
                  <div className="font-display text-[15px] uppercase leading-tight tracking-[-0.01em] text-[#F2F2F3]">
                    {settings?.name || 'Mohamed Alaa'}
                  </div>
                  <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.26em] text-[#8E8E97]">
                    {role}
                  </div>
                  <div className="mt-3 flex items-end justify-between gap-3">
                    <div className="flex h-6 items-end gap-[2px]" aria-hidden="true">
                      {[3, 7, 4, 9, 5, 8, 3, 6, 9, 4, 7, 3, 8, 5].map((h, i) => (
                        <span key={i} className="block w-[2px] bg-white/55" style={{ height: `${h * 2.2}px` }} />
                      ))}
                    </div>
                    <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#6E6E77]">ML / AI</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <a
        href="#about"
        className="mx-auto mt-8 inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.34em] text-[#6E6E77] transition-colors hover:text-[#F2F2F3]"
      >
        <span aria-hidden="true" className="block h-8 w-px bg-white/30" />
        Scroll
      </a>
    </section>
  );
};

export default MonoHero;
