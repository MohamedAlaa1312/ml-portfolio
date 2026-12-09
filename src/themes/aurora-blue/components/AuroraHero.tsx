'use client';

import React, { useEffect, useState } from 'react';
import type { ThemeHeroProps } from '../../types';
import Contour from './Contour';

/**
 * Hero: an oversized uppercase display headline sitting behind the portrait, so
 * the photo partially occludes the type. Built from CMS fields only; a portrait
 * with a background degrades to a framed card with a soft bottom fade.
 */
/**
 * Feathers every edge of the portrait so no straight seam shows where the CMS
 * photo ends: a vertical layer that keeps the head and shoulders solid and fades
 * the bottom, intersected with a horizontal layer that fades the left and right
 * sides into the page.
 */
const PORTRAIT_MASK: React.CSSProperties = {
  maskImage: [
    'linear-gradient(to bottom, transparent 0%, #000 6%, #000 58%, rgba(0,0,0,0.45) 78%, transparent 96%)',
    'linear-gradient(to right, transparent 0%, #000 11%, #000 89%, transparent 100%)',
  ].join(', '),
  maskComposite: 'intersect',
  WebkitMaskImage: [
    'linear-gradient(to bottom, transparent 0%, #000 6%, #000 58%, rgba(0,0,0,0.45) 78%, transparent 96%)',
    'linear-gradient(to right, transparent 0%, #000 11%, #000 89%, transparent 100%)',
  ].join(', '),
  WebkitMaskComposite: 'source-in',
};

/**
 * The display name as one continuous line, bent on a shallow arc. Each letter
 * is nudged along a parabola so the baseline curves the way the reference does.
 */
const NameArc: React.FC<{ text: string }> = ({ text }) => {
  const chars = Array.from(text);
  const last = Math.max(chars.length - 1, 1);
  return (
    <span className="block whitespace-nowrap">
      {chars.map((char, index) => {
        const t = (index / last) * 2 - 1;
        const lift = -(1 - t * t) * 16;
        return (
          <span
            key={`${char}-${index}`}
            className="inline-block"
            style={{ transform: `translateY(${lift}px)` }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        );
      })}
    </span>
  );
};

export const AuroraHero: React.FC<ThemeHeroProps> = ({ content, settings }) => {
  const name = settings?.name || 'Mohamed Alaa';
  const role = settings?.professional_title || 'Machine Learning Engineer';
  const titleLine = (settings?.hero_title || name).toUpperCase();
  const roleLine = role.toUpperCase();
  // Split at the last word so the dash lands where the portrait stands.
  const roleWords = roleLine.trim().split(/\s+/);
  const roleLead = roleWords.length > 1 ? roleWords.slice(0, -1).join(' ') : '';
  const roleTail = roleWords.length > 1 ? roleWords[roleWords.length - 1] : roleLine;
  const titleWords = titleLine.split(/\s+/).filter(Boolean);
  const summary = content?.summary || settings?.bio || '';
  const cmsPortrait = settings?.profile_image_url || settings?.profile_image || '/images/profile.jpg';
  // Cut-out portrait layers over the display type; if the asset is missing we fall
  // back to the CMS photo rendered as a framed card.
  const [cutoutMissing, setCutoutMissing] = useState(false);
  // Pointer parallax: a small drift on the portrait, glow and headline when a
  // mouse moves over the hero. Disabled for touch pointers and reduced motion.
  const [drift, setDrift] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduce || !fine) return;

    let frame = 0;
    const onMove = (event: MouseEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const x = (event.clientX / window.innerWidth - 0.5) * 2;
        const y = (event.clientY / window.innerHeight - 0.5) * 2;
        setDrift({ x, y });
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  const portrait = cutoutMissing ? cmsPortrait : '/images/hero-portrait.png';
  const badge = content?.badge || role;

  return (
    <section
      id="hero"
      className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden px-4 pt-28 pb-16 sm:px-6"
    >
      <Contour opacity={0.55} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/3 -z-10 h-[420px] bg-[radial-gradient(ellipse_at_center,rgba(176,18,39,0.22),transparent_65%)]"
      />

      <div data-hero-root className="relative mx-auto w-full max-w-6xl">
        <h1
          data-hero="name"
          className="relative text-center font-display font-extrabold uppercase tracking-tighter text-[#F6EFEF] text-[17vw] leading-[0.92] sm:flex sm:min-h-[460px] sm:flex-col sm:justify-center sm:text-[10.5vw] sm:leading-[0.9] lg:text-[7.5rem]">
          <span className="block">
            {/* Phones read the name stacked, above the photo, in full. */}
            <span className="sm:hidden" style={{ transform: `translate3d(${drift.x * -6}px, ${drift.y * -4}px, 0)` }}>
              {titleWords.map((word, index) => (
                <React.Fragment key={`${word}-${index}`}>
                  <span className="hero-word block" style={{ animationDelay: `${120 + index * 130}ms` }}>
                    {word}
                  </span>
                </React.Fragment>
              ))}
            </span>
            {/* From sm up the name is one continuous line at full size. His body
                covers the middle of it, so the covered stretch is repeated as a
                blurred copy painted above the portrait: the name reads complete
                and out of focus where it passes behind him, instead of cut. The
                line also drifts sideways, so every letter clears his figure at
                some point in the cycle. */}
            <span className="relative hidden sm:block">
              <span className="block" style={{ transform: `translate3d(${drift.x * -6}px, ${drift.y * -4}px, 0)` }}>
                <NameArc text={titleLine} />
              </span>
              <span
                aria-hidden="true"
                className="hero-name-blur pointer-events-none absolute inset-0 z-20"
              >
                <span className="block" style={{ transform: `translate3d(${drift.x * -6}px, ${drift.y * -4}px, 0)` }}>
                  <NameArc text={titleLine} />
                </span>
              </span>
            </span>
          </span>
          <span
            data-hero="role"
            className="relative z-30 mt-2 block text-[0.3em] leading-[1.15] tracking-[0.02em] text-[#C9B8BB] sm:mt-3"
          >
            {/* Phones read the title in full above the portrait. From sm up the
                portrait sits in the middle of this line, so the title is split
                around it with a dash centred on the figure: the gap reads as
                deliberate instead of clipping the words behind his body. */}
            <span className="sm:hidden">{roleLine}</span>
            <span className="hidden sm:grid sm:grid-cols-[1fr_230px_1fr] sm:items-center">
              <span className="pr-4 text-right">{roleLead}</span>
              <span aria-hidden="true" className="flex items-center justify-center">
                <span className="h-px w-20 bg-white/50" />
              </span>
              <span className="pl-4 text-left">{roleTail}</span>
            </span>
          </span>
        </h1>

        <div
          data-hero="photo"
          style={{ transform: `translate3d(${drift.x * 12}px, ${drift.y * 8}px, 0)` }}
          className="pointer-events-none relative z-10 mx-auto mt-5 flex justify-center transition-transform duration-300 ease-out sm:absolute sm:inset-x-0 sm:top-0 sm:mt-0 sm:items-start"
        >
          <div className="relative">
            <div
              aria-hidden="true"
              style={{ transform: `translate3d(${drift.x * -18}px, ${drift.y * -12}px, 0)` }}
              className="neon-bloom absolute -inset-x-24 -bottom-24 -top-16 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,46,77,0.58),rgba(255,46,77,0.2)_44%,transparent_76%)] blur-[64px]"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portrait}
              alt={`Portrait of ${name}`}
              width={627}
              height={1096}
              onError={() => setCutoutMissing(true)}
              style={cutoutMissing ? PORTRAIT_MASK : undefined}
              className={
                cutoutMissing
                  ? 'relative h-[52vh] max-h-[460px] w-auto object-cover object-top sm:h-[440px] sm:max-h-[440px]'
                  : 'relative h-[56vh] max-h-[520px] w-auto object-contain object-bottom drop-shadow-[0_24px_60px_rgba(0,0,0,0.5)] sm:h-[440px] sm:max-h-[440px]'
              }
            />
          </div>
        </div>
      </div>

      <div className="relative z-20 mx-auto mt-8 w-full max-w-3xl text-center sm:mt-8">
        {summary && (
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#C9B8BB] sm:text-base">
            {summary}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#projects"
            className="rounded-full bg-[#B01227] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D2173A]"
          >
            View Projects
          </a>
          {settings?.resume_url && (
            <a
              href={settings.resume_url}
              target={/^https?:/i.test(settings.resume_url) || settings.resume_url.endsWith('.pdf') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-[#F6EFEF] transition-colors hover:border-white/30"
            >
              View CV
            </a>
          )}
        </div>
      </div>

      <a
        href="#about"
        className="relative z-20 mx-auto mt-9 flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-[#A08E92] transition-colors hover:text-white"
      >
        Scroll
        <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
};

export default AuroraHero;
