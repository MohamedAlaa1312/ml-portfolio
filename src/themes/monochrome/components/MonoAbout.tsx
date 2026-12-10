'use client';

import React, { useState } from 'react';
import type { ThemeAboutProps } from '../../types';
import Contour from './Contour';
import Reveal from './Reveal';
import { MonoSectionRail } from './MonoSectionRail';

/**
 * About: giant centred heading, the name stacked on tight lines with a blue
 * greeting above it, portrait with a glow, one paragraph and two actions.
 */
export const MonoAbout: React.FC<ThemeAboutProps> = ({ content, settings }) => {
  const heading = content?.badge || 'About Me';
  const greeting = "Hi, I'm";
  const lead = content?.heading || '';
  const name = settings?.name || 'Mohamed Alaa';
  const paragraph = content?.description || settings?.bio || '';
  const cmsPortrait = settings?.profile_image_url || settings?.profile_image || '/images/about-profile.jpg';
  const [cutoutMissing, setCutoutMissing] = useState(false);
  const portrait = cutoutMissing ? cmsPortrait : '/images/hero-portrait.png';
  const nameWords = name.split(/\s+/).filter(Boolean);

  return (
    <section id="about" className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-24">
      <Contour opacity={0.4} />

      <div className="relative mx-auto max-w-6xl">
        <MonoSectionRail index="02" label="About" metric="Profile" />
        <h2 className="pointer-events-none select-none text-center font-display text-[13vw] font-extrabold uppercase leading-none tracking-tighter text-[var(--m-ink)]/90 sm:text-[9vw] lg:text-[7.5rem]">
          {heading}
        </h2>

        <div className="mt-10 grid items-center gap-10 sm:mt-4 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1fr)] md:gap-8">
          <Reveal className="order-2 md:order-1">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--m-ink)]">{greeting}</p>
            <h3 className="mt-2 font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-[var(--m-ink)] sm:text-5xl">
              {nameWords.map((word, index) => (
                <span key={`${word}-${index}`} className="block">
                  {word}
                </span>
              ))}
            </h3>
            {settings?.location && (
              <p className="mt-3 text-xs uppercase tracking-[0.16em] text-[var(--m-muted-2)]">{settings.location}</p>
            )}
          </Reveal>

          <Reveal delayMs={80} className="order-1 flex justify-center md:order-2">
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-8 rounded-full blur-2xl" style={{ background: 'radial-gradient(circle at center, var(--m-portrait-glow), transparent 68%)' }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={portrait}
              onError={() => setCutoutMissing(true)}
                alt={`Portrait of ${name}`}
                width={360}
                height={440}
                className="relative h-[360px] w-auto object-contain object-bottom sm:h-[460px]" style={{ filter: 'drop-shadow(0 24px 56px var(--m-portrait-shadow))' }}
              />
            </div>
          </Reveal>

          <Reveal delayMs={140} className="order-3">
            {lead && (
              <p className="text-sm font-semibold leading-snug text-[var(--m-ink)] sm:text-base">{lead}</p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-[var(--m-muted)] sm:text-base">{paragraph}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              {settings?.resume_url && (
                <a
                  href={settings.resume_url}
                  target={/^https?:/i.test(settings.resume_url) || settings.resume_url.endsWith('.pdf') ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  className="rounded-[7px] bg-[var(--m-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--m-bg)] transition-opacity hover:opacity-85"
                >
                  View CV
                </a>
              )}
              <a
                href="#projects"
                className="rounded-[7px] border border-[#20948A]/35 bg-[#20948A]/10 px-5 py-2.5 text-sm font-semibold text-[var(--m-ink)] transition-colors hover:border-[#D8FF4A]"
              >
                View Projects
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default MonoAbout;
