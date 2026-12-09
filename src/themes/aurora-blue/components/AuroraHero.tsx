'use client';

import React, { useEffect, useState } from 'react';
import type { ThemeHeroProps } from '../../types';
import Contour from './Contour';

/**
 * Hero: an oversized uppercase display headline sitting behind the portrait, so
 * the photo partially occludes the type. Built from CMS fields only; a portrait
 * with a background degrades to a framed card with a soft bottom fade.
 */
export const AuroraHero: React.FC<ThemeHeroProps> = ({ content, settings }) => {
  const name = settings?.name || 'Mohamed Alaa';
  const role = settings?.professional_title || 'Machine Learning Engineer';
  const titleLine = (settings?.hero_title || name).toUpperCase();
  const roleLine = role.toUpperCase();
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
      className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden bg-[linear-gradient(180deg,#2A0A0D_0%,#1A0709_38%,#0C0507_72%,#080506_100%)] px-4 pt-28 pb-16 sm:px-6"
    >
      <Contour opacity={0.55} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/3 -z-10 h-[420px] bg-[radial-gradient(ellipse_at_center,rgba(176,18,39,0.22),transparent_65%)]"
      />

      <div className="relative mx-auto w-full max-w-6xl">
        <h1
          style={{ transform: `translate3d(${drift.x * -6}px, ${drift.y * -4}px, 0)` }}
          className="relative z-0 text-center font-display font-extrabold uppercase tracking-tighter text-[#F6EFEF] text-[17vw] leading-[0.92] sm:text-[10.5vw] sm:leading-[0.9] lg:text-[7.5rem]">
          <span className="block">
            {titleWords.map((word, index) => (
              <React.Fragment key={`${word}-${index}`}>
                <span
                  className="hero-word block sm:inline"
                  style={{ animationDelay: `${120 + index * 130}ms` }}
                >
                  {word}
                </span>
                {index < titleWords.length - 1 && <span className="hidden sm:inline"> </span>}
              </React.Fragment>
            ))}
          </span>
          <span className="mt-2 block text-[0.3em] leading-[1.15] tracking-[0.02em] text-[#C9B8BB] sm:mt-3">
            {roleLine}
          </span>
        </h1>

        <div
          style={{ transform: `translate3d(${drift.x * 12}px, ${drift.y * 8}px, 0)` }}
          className="pointer-events-none relative z-10 mx-auto mt-5 flex justify-center transition-transform duration-300 ease-out sm:absolute sm:inset-x-0 sm:top-auto sm:-bottom-8 sm:mt-0 sm:items-end"
        >
          <div className="relative">
            <div
              aria-hidden="true"
              style={{ transform: `translate3d(${drift.x * -18}px, ${drift.y * -12}px, 0)` }}
              className="neon-bloom absolute -inset-16 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,46,77,0.42),rgba(255,46,77,0.12)_45%,transparent_72%)] blur-3xl"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portrait}
              alt={`Portrait of ${name}`}
              width={627}
              height={1096}
              onError={() => setCutoutMissing(true)}
              className={
                cutoutMissing
                  ? 'relative h-[31vh] max-h-[300px] w-auto rounded-[2rem] border border-white/10 object-cover object-top shadow-[0_40px_120px_-40px_rgba(255,46,77,0.45)] sm:h-[30vh] sm:max-h-[360px]'
                  : 'relative h-[50vh] max-h-[430px] w-auto object-contain object-bottom drop-shadow-[0_30px_70px_rgba(0,0,0,0.75)] sm:h-[40vh] sm:max-h-[345px]'
              }
            />
          </div>
        </div>
      </div>

      <div className="relative z-20 mx-auto mt-10 w-full max-w-3xl text-center sm:mt-14">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-[#C9B8BB]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF2E4D]" aria-hidden="true" />
          {badge}
        </p>
        {summary && (
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#C9B8BB] sm:text-base">
            {summary}
          </p>
        )}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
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
        className="relative z-20 mx-auto mt-12 flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-[#A08E92] transition-colors hover:text-white"
      >
        Scroll
        <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
};

export default AuroraHero;
