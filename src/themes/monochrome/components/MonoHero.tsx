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
const REST_LEN_DESKTOP = 226; // px of webbing at rest: a long drop, so it swings slow and wide
const REST_LEN_MOBILE = 112; // shorter on phones so the card still lands inside the fold
const MAX_STRETCH = 168; // px the lanyard can be pulled before it stops giving
const STRETCH_K = 42; // how hard the webbing snaps back
const STRETCH_C = 4.2; // rubber: overshoots once, then settles
const K = 9.5; // soft spring: a long pendulum, so the swing is big and unhurried
const C = 1.15; // light damping: it keeps swinging for a while before it settles
const MAX_ANGLE = 0.5; // radians, hard stop so the card never flips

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
  const state = useRef({
    angle: 0,
    vel: 0,
    pointer: 0,
    scrollImpulse: 0,
    len: REST_LEN_DESKTOP,
    lenVel: 0,
    dragging: false,
    dragX: 0,
    dragY: 0,
    anchorX: 0,
    anchorY: 0,
  });

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      // No motion, but the card still has to hang off the end of the strap.
      const rest = window.innerWidth < 640 ? REST_LEN_MOBILE : REST_LEN_DESKTOP;
      if (strapBoxRef.current) strapBoxRef.current.style.height = `${rest + 8}px`;
      if (cardRef.current) cardRef.current.style.transform = `translate(-50%, ${rest}px)`;
      return;
    }

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const restLen = window.innerWidth < 640 ? REST_LEN_MOBILE : REST_LEN_DESKTOP;
    state.current.len = restLen;
    let raf = 0;
    let last = performance.now();
    let idle = 0;

    const onMove = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth - 0.5; // -0.5 .. 0.5
      state.current.pointer = x * MAX_ANGLE * 1.85;
    };
    const onLeave = (e: MouseEvent) => {
      // Only when the pointer truly leaves the window. A plain mouseout fires on
      // every element boundary and would pin the card upright.
      if (!e.relatedTarget) state.current.pointer = 0;
    };
    let lastScroll = window.scrollY;
    const onScroll = () => {
      const dy = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      // Scroll speed kicks the card; clamped so a flick cannot spin it.
      state.current.scrollImpulse = Math.max(-1.4, Math.min(1.4, dy / 90));
    };

    // Listen for the pointer on every device: a touch screen simply never fires
    // these, and gating the listener behind a media query meant the card ignored
    // the mouse in browsers that report no hover capability.
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseout', onLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      idle += dt;
      const s = state.current;

      if (s.dragging) {
        // Pulled: the webbing gives until MAX_STRETCH, then the card tracks the
        // pointer with a little lag so the strap reads as elastic.
        const dist = Math.hypot(s.dragX, s.dragY);
        const targetLen = Math.min(restLen + MAX_STRETCH, Math.max(restLen * 0.6, dist));
        s.len += (targetLen - s.len) * Math.min(1, dt * 18);
        const targetAngle = Math.max(-1.15, Math.min(1.15, Math.atan2(s.dragX, Math.max(1, s.dragY))));
        const prev = s.angle;
        s.angle += (targetAngle - s.angle) * Math.min(1, dt * 14);
        s.vel = (s.angle - prev) / Math.max(dt, 0.001);
        s.lenVel = 0;
      } else {
        // Released: the webbing snaps back like rubber, and the card keeps
        // swinging on the spring.
        const idleSway = Math.sin(idle * 0.72) * (fine ? 0.05 : 0.085);
        const target = s.pointer + idleSway + s.scrollImpulse * 0.3;
        s.scrollImpulse *= 0.9;
        const accel = K * (target - s.angle) - C * s.vel;
        s.vel += accel * dt;
        s.angle += s.vel * dt;
        const lenAccel = STRETCH_K * (restLen - s.len) - STRETCH_C * s.lenVel;
        s.lenVel += lenAccel * dt;
        s.len += s.lenVel * dt;
      }
      if (s.angle > MAX_ANGLE) {
        s.angle = MAX_ANGLE;
        s.vel *= -0.35;
      }
      if (s.angle < -MAX_ANGLE) {
        s.angle = -MAX_ANGLE;
        s.vel *= -0.35;
      }

      // One rigid chain: the strap runs from the pinned clip at the top to the
      // card's clip point, and the card hangs along that same line. The strap
      // and the card share one angle and one length, so they can never separate.
      const side = s.len * Math.sin(s.angle);
      const drop = s.len * Math.cos(s.angle);
      if (strapBoxRef.current) {
        strapBoxRef.current.style.height = `${(s.len + 8).toFixed(1)}px`;
        strapBoxRef.current.style.transform = `translateX(-50%) rotate(${s.angle.toFixed(4)}rad)`;
        strapBoxRef.current.style.width = `${Math.max(10, 17 - (s.len - restLen) * 0.016).toFixed(1)}px`;
      }
      if (cardRef.current) {
        cardRef.current.style.transform = `translate(-50%, 0) translate(${side.toFixed(1)}px, ${drop.toFixed(1)}px) rotate(${s.angle.toFixed(4)}rad)`;
        cardRef.current.style.setProperty('--sheen', `${(50 + s.angle * 110).toFixed(1)}%`);
        cardRef.current.style.setProperty('--tilt', `${(s.angle * 3.2).toFixed(2)}px`);
      }
    raf = requestAnimationFrame(tick);
    };
    // Drag: grab the card, the lanyard stretches; let go and it snaps back.
    const card = cardRef.current;
    const onDragDown = (e: PointerEvent) => {
      const el = strapBoxRef.current?.getBoundingClientRect();
      if (!el) return;
      state.current.dragging = true;
      state.current.anchorX = el.left + el.width / 2;
      state.current.anchorY = el.top;
      updateDrag(e);
      card?.setPointerCapture?.(e.pointerId);
    };
    const updateDrag = (e: PointerEvent) => {
      const s = state.current;
      s.dragX = e.clientX - s.anchorX;
      s.dragY = Math.max(0, e.clientY - s.anchorY);
    };
    const onDragMove = (e: PointerEvent) => {
      if (!state.current.dragging) return;
      e.preventDefault();
      updateDrag(e);
    };
    const onDragUp = () => {
      if (!state.current.dragging) return;
      state.current.dragging = false;
      // Carry the release velocity into the swing so it does not stop dead.
      state.current.vel += Math.max(-6, Math.min(6, state.current.vel));
    };
    card?.addEventListener('pointerdown', onDragDown);
    window.addEventListener('pointermove', onDragMove, { passive: false });
    window.addEventListener('pointerup', onDragUp);
    window.addEventListener('pointercancel', onDragUp);

    raf = requestAnimationFrame(tick);

    return () => {
      card?.removeEventListener('pointerdown', onDragDown);
      window.removeEventListener('pointermove', onDragMove);
      window.removeEventListener('pointerup', onDragUp);
      window.removeEventListener('pointercancel', onDragUp);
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
            <div ref={strapBoxRef} aria-hidden="true" className="relative" style={{ height: '226px', width: '17px' }}>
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
              className="absolute left-1/2 top-0 w-[238px] origin-top cursor-grab touch-pan-y will-change-transform active:cursor-grabbing sm:w-[252px]"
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
        <span aria-hidden="true" className="block h-8 w-px bg-white/30" />
        Scroll
      </a>
    </section>
  );
};

export default MonoHero;
