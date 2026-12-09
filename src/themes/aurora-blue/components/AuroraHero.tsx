'use client';

import React from 'react';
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
  const portrait = settings?.profile_image_url || settings?.profile_image || '/images/profile.jpg';
  const badge = content?.badge || role;

  return (
    <section
      id="hero"
      className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden px-4 pt-28 pb-16 sm:px-6"
    >
      <Contour opacity={0.55} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/3 -z-10 h-[420px] bg-[radial-gradient(ellipse_at_center,rgba(44,103,237,0.22),transparent_65%)]"
      />

      <div className="relative mx-auto w-full max-w-6xl">
        <h1 className="relative z-0 text-center font-display font-extrabold uppercase tracking-tighter text-[#F0F0FF] text-[17vw] leading-[0.92] sm:text-[10.5vw] sm:leading-[0.9] lg:text-[7.5rem]">
          <span className="block">
            {titleWords.map((word, index) => (
              <React.Fragment key={`${word}-${index}`}>
                <span className="block sm:inline">{word}</span>
                {index < titleWords.length - 1 && <span className="hidden sm:inline"> </span>}
              </React.Fragment>
            ))}
          </span>
          <span className="mt-2 block text-[0.3em] leading-[1.15] tracking-[0.02em] text-[#C0C0DC] sm:mt-3">
            {roleLine}
          </span>
        </h1>

        <div className="pointer-events-none relative z-10 mx-auto mt-5 flex justify-center sm:absolute sm:inset-x-0 sm:top-1/2 sm:mt-0 sm:-translate-y-1/2">
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-6 rounded-[2.5rem] bg-[radial-gradient(ellipse_at_center,rgba(60,132,246,0.35),transparent_70%)] blur-2xl"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portrait}
              alt={`Portrait of ${name}`}
              width={420}
              height={520}
              className="relative h-[31vh] max-h-[300px] w-auto sm:h-[30vh] sm:max-h-[360px] rounded-[2rem] border border-white/10 object-cover object-top shadow-[0_40px_120px_-40px_rgba(44,103,237,0.65)] [mask-image:linear-gradient(to_bottom,black_80%,transparent_100%)]"
            />
          </div>
        </div>
      </div>

      <div className="relative z-20 mx-auto mt-10 w-full max-w-3xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-[#C0C0DC]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#3C84F6]" aria-hidden="true" />
          {badge}
        </p>
        {summary && (
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#C0C0DC] sm:text-base">
            {summary}
          </p>
        )}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#projects"
            className="rounded-full bg-[#2C67ED] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3C84F6]"
          >
            View Projects
          </a>
          {settings?.resume_url && (
            <a
              href={settings.resume_url}
              target={/^https?:/i.test(settings.resume_url) || settings.resume_url.endsWith('.pdf') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-[#F0F0FF] transition-colors hover:border-white/30"
            >
              View CV
            </a>
          )}
        </div>
      </div>

      <a
        href="#about"
        className="relative z-20 mx-auto mt-12 flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-[#8B8BAD] transition-colors hover:text-white"
      >
        Scroll
        <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
};

export default AuroraHero;
