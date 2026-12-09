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
const REST_LEN = 96; // px of webbing at rest
const MAX_STRETCH = 230; // px the lanyard can be pulled before it stops giving
const STRETCH_K = 62; // how hard the webbing snaps back
const STRETCH_C = 6.2; // rubber: overshoots once, then settles
const K = 26; // spring stiffness toward the driven target angle
const C = 1.9; // damping: under-damped enough to overshoot once, then settle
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

  const cardRef = useRef<HTMLDivElement | null>(null);
  const strapBoxRef = useRef<HTMLDivElement | null>(null);
  const strapInnerRef = useRef<HTMLDivElement | null>(null);
  const state = useRef({
    angle: 0,
    vel: 0,
    pointer: 0,
    scrollImpulse: 0,
    len: REST_LEN,
    lenVel: 0,
    dragging: false,
    dragX: 0,
    dragY: 0,
    anchorX: 0,
    anchorY: 0,
  });

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let raf = 0;
    let last = performance.now();
    let idle = 0;

    const onMove = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth - 0.5; // -0.5 .. 0.5
      state.current.pointer = x * MAX_ANGLE * 1.7;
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

      if (s.dragging) {
        // Pulled: the webbing gives until MAX_STRETCH, then the card tracks the
        // pointer with a little lag so the strap reads as elastic.
        const dist = Math.hypot(s.dragX, s.dragY);
        const targetLen = Math.min(REST_LEN + MAX_STRETCH, Math.max(REST_LEN * 0.55, dist));
        s.len += (targetLen - s.len) * Math.min(1, dt * 18);
        const targetAngle = Math.max(-1.15, Math.min(1.15, Math.atan2(s.dragX, Math.max(1, s.dragY))));
        const prev = s.angle;
        s.angle += (targetAngle - s.angle) * Math.min(1, dt * 14);
        s.vel = (s.angle - prev) / Math.max(dt, 0.001);
        s.lenVel = 0;
      } else {
        // Released: the webbing snaps back like rubber, and the card keeps
        // swinging on the spring.
        const idleSway = Math.sin(idle * 1.05) * (fine ? 0.022 : 0.06);
        const target = s.pointer + idleSway + s.scrollImpulse * 0.22;
        s.scrollImpulse *= 0.9;
        const accel = K * (target - s.angle) - C * s.vel;
        s.vel += accel * dt;
        s.angle += s.vel * dt;
        const lenAccel = STRETCH_K * (REST_LEN - s.len) - STRETCH_C * s.lenVel;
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
        strapBoxRef.current.style.width = `${Math.max(20, 30 - (s.len - REST_LEN) * 0.028).toFixed(1)}px`;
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

      <div className="mx-auto flex w-full max-w-[1180px] items-baseline justify-between border-b border-[#20948A]/35 pb-3 font-mono text-[10px] uppercase tracking-[0.34em] text-[#8C8071]">
        <span>
          <span className="text-[#D8FF4A]">01</span> — Identity
        </span>
        <span className="hidden sm:inline">Pass / 2026</span>
      </div>

      <div className="mx-auto grid w-full max-w-[1180px] flex-1 items-start gap-10 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-12 lg:pt-10">
        <div className="order-2 lg:order-1">
          <h1
            className="font-display uppercase text-[#F3EADA]"
            style={{ fontSize: 'clamp(2.6rem, 6.6vw, 5.4rem)', lineHeight: 0.86, letterSpacing: '-0.04em', fontWeight: 800 }}
          >
            {name}
          </h1>
          <div className="mt-5 border-t border-white/20 pt-3 font-mono text-[10px] uppercase tracking-[0.3em] text-[#B0A18C]">
            {role}
          </div>
          {summary && (
            <p className="mt-6 max-w-[44ch] text-[13.5px] leading-[1.75] text-[#A2937F]">{summary}</p>
          )}
          <div className="mt-8 flex flex-wrap items-stretch gap-2 font-mono text-[10px] uppercase tracking-[0.24em]">
            <a href="#projects" className="group inline-flex items-center gap-3 border border-[#F3EADA] bg-[#F3EADA] px-5 py-3 text-[#08080A] transition-colors hover:bg-transparent hover:text-[#F3EADA]">
              View Projects
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
            </a>
            {settings?.resume_url && (
              <a
                href={settings.resume_url}
                target={/^https?:/i.test(settings.resume_url) || settings.resume_url.endsWith('.pdf') ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 border border-white/25 px-5 py-3 text-[#E4D9C6] transition-colors hover:border-[#F3EADA] hover:text-[#F3EADA]"
              >
                View CV
              </a>
            )}
          </div>
        </div>

        {/* The badge: strap from the top of the frame, clip, then the card */}
        <div className="order-1 flex justify-center lg:order-2 lg:justify-end">
          <div className="relative flex w-full max-w-[340px] flex-col items-center" style={{ perspective: '900px' }}>
            {/* lanyard webbing: stitched edge, woven face, flares into the clip */}
            <div ref={strapBoxRef} aria-hidden="true" className="relative w-full" style={{ height: '96px' }}>
              <div
                ref={strapInnerRef}
                className="absolute left-1/2 top-0 h-full origin-top"
                style={{
                  width: '30px',
                  transform:
                    'translateX(calc(-50% + var(--strap-shift, 0px))) rotate(var(--strap-angle, 0deg))',
                  filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.55))',
                }}
              >
                <div
                  className="relative h-full w-full"
                  style={{
                    clipPath: 'polygon(39% 0, 61% 0, 100% 100%, 0 100%)',
                    background:
                      'linear-gradient(90deg,#1A1613 0%,#26262c 14%,#33333a 34%,#1b1b20 52%,#2e2e35 74%,#22222a 88%,#1A1613 100%)',
                    boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.09)',
                  }}
                >
                  {/* woven texture */}
                  <div
                    className="absolute inset-0 opacity-[0.22]"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(45deg, rgba(255,255,255,0.55) 0 1px, transparent 1px 3px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.6) 0 1px, transparent 1px 3px)',
                    }}
                  />
                  {/* stitched edges */}
                  <div className="absolute inset-y-[3px] left-[15%] w-px bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.5)_0_4px,transparent_4px_8px)]" />
                  <div className="absolute inset-y-[3px] right-[15%] w-px bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.5)_0_4px,transparent_4px_8px)]" />
                </div>
              </div>
            </div>
            <div
              ref={cardRef}
              data-mono-card
              className="absolute left-1/2 top-0 w-full origin-top cursor-grab touch-pan-y will-change-transform active:cursor-grabbing"
              style={{ transformOrigin: '50% 0%', transform: 'translate(-50%, 0)' }}
            >
              {/* metal grip: barrel, jaw and rivet, biting the punch slot */}
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-[-15px] z-20 flex h-[30px] w-[42px] -translate-x-1/2 flex-col items-center"
              >
                <div
                  className="h-[13px] w-[34px] rounded-t-[7px]"
                  style={{
                    background: 'linear-gradient(180deg,#CFC7B6 0%,#9A9488 42%,#4A463F 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 2px 6px rgba(0,0,0,0.6)',
                  }}
                />
                <div
                  className="mt-[1px] h-[15px] w-[26px] rounded-b-[3px]"
                  style={{
                    background: 'linear-gradient(180deg,#D8CFBD 0%,#9A9284 46%,#4E4A43 100%)',
                    boxShadow: 'inset 0 -1px 0 rgba(0,0,0,0.7), inset 1px 0 0 rgba(255,255,255,0.18)',
                  }}
                />
                <span
                  className="absolute left-1/2 top-[9px] h-[4px] w-[4px] -translate-x-1/2 rounded-full"
                  style={{ background: 'radial-gradient(circle at 35% 30%,#FFF7E8,#8C8477)' }}
                />
              </div>
              <div className="relative border border-white/20 bg-[#0B0B0E] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
                {/* punch slot: the exact point the strap ends at */}
                <div aria-hidden="true" className="flex justify-center pt-[5px]">
                  <span
                    className="block h-[6px] w-[34px] rounded-full"
                    style={{
                      background: 'linear-gradient(180deg,#000 0%,#141419 60%,#2a2a31 100%)',
                      boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.14)',
                    }}
                  />
                </div>
                {/* card head: live status + model-card framing */}
                <div className="flex items-center justify-between border-b border-[#20948A]/25 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.26em] text-[#A2937F]">
                  <span className="flex items-center gap-1.5 text-[#D8FF4A]">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inset-0 animate-ping rounded-full bg-[#D8FF4A] opacity-80" />
                      <span className="relative h-1.5 w-1.5 rounded-full bg-[#D8FF4A]" />
                    </span>
                    Open to work
                  </span>
                  <span>2026</span>
                </div>

                <div className="relative h-[clamp(170px,32vh,300px)] w-full overflow-hidden bg-[#0D1717]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={portrait}
                    alt={`Portrait of ${settings?.name || 'Mohamed Alaa'}`}
                    width={627}
                    height={1096}
                    onError={() => setCutoutMissing(true)}
                    className="h-full w-full object-cover object-top grayscale contrast-[1.05]"
                    style={{ transform: 'translateY(var(--tilt, 0px)) scale(1.04)' }}
                  />
                  {/* sheen that travels with the swing */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 mix-blend-screen opacity-40"
                    style={{
                      background:
                        'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.5) 46%, transparent 62%)',
                      backgroundSize: '220% 100%',
                      backgroundPosition: 'var(--sheen, 50%) 0',
                    }}
                  />
                  {/* corner registration marks */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-2">
                    <span className="absolute left-0 top-0 h-2.5 w-2.5 border-l border-t border-white/40" />
                    <span className="absolute right-0 top-0 h-2.5 w-2.5 border-r border-t border-white/40" />
                    <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-white/40" />
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-white/40" />
                  </div>
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(8,8,10,0.9),transparent_58%)]" />
                  <span className="absolute bottom-2 left-3 font-mono text-[8px] uppercase tracking-[0.3em] text-white/60">
                    Model card
                  </span>
                </div>

                <div className="px-4 pb-4 pt-3">
                  <div className="font-display text-[16px] uppercase leading-none tracking-[-0.01em] text-[#F3EADA]">
                    {settings?.name || 'Mohamed Alaa'}
                  </div>
                  <div className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.24em] text-[#A2937F]">
                    {role}
                  </div>

                  {/* the card's data block: identity as a record */}
                  <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-[#20948A]/25 pt-2.5 font-mono text-[8px] uppercase tracking-[0.18em]">
                    <div>
                      <dt className="text-[#8C8071]">Id</dt>
                      <dd className="text-[#E4D9C6]">MA-2026-0712</dd>
                    </div>
                    <div>
                      <dt className="text-[#8C8071]">Field</dt>
                      <dd className="text-[#E4D9C6]">ML / Data</dd>
                    </div>
                    <div>
                      <dt className="text-[#8C8071]">Issued</dt>
                      <dd className="text-[#E4D9C6]">12 / 2026</dd>
                    </div>
                    <div>
                      <dt className="text-[#8C8071]">Valid</dt>
                      <dd className="text-[#E4D9C6]">Open ended</dd>
                    </div>
                  </dl>

                  <div className="mt-3 flex items-end justify-between gap-3 border-t border-[#20948A]/25 pt-2.5">
                    <div>
                      <div className="flex h-7 items-end gap-[2px]" aria-hidden="true">
                        {[3, 7, 4, 9, 5, 8, 3, 6, 9, 4, 7, 3, 8, 5, 9, 4, 6, 3, 7, 5].map((h, i) => (
                          <span key={i} className="block w-[2px] bg-[#D8FF4A]/75" style={{ height: `${h * 2.6}px` }} />
                        ))}
                      </div>
                      <div className="mt-1 font-mono text-[7px] tracking-[0.32em] text-[#8C8071]">0 0 7 1 2 0 0 6</div>
                    </div>
                    <span className="font-mono text-[8px] uppercase tracking-[0.24em] text-[#8C8071]">ML / AI</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <a
        href="#about"
        className="mx-auto mt-8 inline-flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.34em] text-[#8C8071] transition-colors hover:text-[#F3EADA]"
      >
        <span aria-hidden="true" className="block h-8 w-px bg-white/30" />
        Scroll
      </a>
    </section>
  );
};

export default MonoHero;
