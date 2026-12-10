'use client';

import React from 'react';
import type { ThemeExperienceProps } from '../../types';
import type { Experience } from '@/lib/supabase/types';
import Contour from './Contour';
import Reveal from './Reveal';
import { MonoSectionRail } from './MonoSectionRail';

const EDUCATION = /education|degree|university|college|student|bachelor|master|school|academy|faculty|institute/i;

const formatRange = (item: Experience) => {
  const start = (item.start_date || '').slice(0, 4);
  const end = item.is_current || item.current_position ? 'Present' : (item.end_date || '').slice(0, 4);
  if (!start && !end) return '';
  return end ? `${start} — ${end}` : start;
};

const TimelineColumn: React.FC<{ title: string; items: Experience[]; showTitle: boolean }> = ({ title, items, showTitle }) => (
  <div>
    {showTitle && (
      <h3 className="mb-6 font-display text-xl font-bold tracking-tight text-[var(--m-ink)] sm:text-2xl">{title}</h3>
    )}
    <ol className="relative space-y-7 border-l border-[#20948A]/30 pl-6">
      {items.map((item, index) => {
        const logo = item.company_logo_url || item.company_logo || null;
        const tags = [item.employment_type, item.location].filter(Boolean).slice(0, 2);
        return (
          <Reveal as="li" key={item.id} delayMs={index * 60} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[2.15rem] top-1 flex h-7 w-7 items-center justify-center rounded-full border border-[#20948A]/35 bg-[var(--m-surface-2)] text-[11px] font-semibold text-[var(--m-muted)]"
            >
              {index + 1}
            </span>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                {logo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logo}
                    alt=""
                    width={36}
                    height={36}
                    className="h-9 w-9 shrink-0 rounded-xl border border-[#20948A]/30 bg-[#20948A]/10 object-contain p-1"
                  />
                )}
                <div>
                  <p className="text-sm font-semibold text-[var(--m-ink)]">{item.company}</p>
                  <p className="mt-1 text-base font-semibold leading-snug text-[var(--m-ink)]">{item.role}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-[7px] border border-[#20948A]/30 bg-[#20948A]/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-[var(--m-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <span className="shrink-0 rounded-[7px] border border-[#20948A]/30 bg-[var(--m-surface-2)] px-3 py-1 text-[11px] font-medium text-[var(--m-muted)]">
                {formatRange(item)}
              </span>
            </div>
            {item.description && (
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-[var(--m-muted-2)]">{item.description}</p>
            )}
          </Reveal>
        );
      })}
    </ol>
  </div>
);

/**
 * Education and experience as two side-by-side timelines. Both columns come from
 * the experience collection: entries whose employment type reads as education
 * fill the left column. When nothing matches, the single column takes the width
 * instead of leaving an empty half.
 */
export const MonoTimeline: React.FC<ThemeExperienceProps> = ({ content, experienceList }) => {
  const published = (experienceList || [])
    .filter((item) => item.status === 'published' && item.enabled !== false)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

  const education = published.filter((item) => EDUCATION.test(item.employment_type || ''));
  const work = published.filter((item) => !EDUCATION.test(item.employment_type || ''));
  const heading = content?.title || 'Experience';
  const subtitle = content?.subtitle || '';

  return (
    <section id="experience" className="relative overflow-hidden px-4 py-24 sm:px-6 sm:py-32">
      <Contour opacity={0.35} />
      <div className="relative mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <MonoSectionRail index="03" label="Experience" metric="Track record" />
          <h2 className="font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--m-ink)] sm:text-5xl">
            {heading}
          </h2>
          {subtitle && <p className="mt-4 text-sm leading-relaxed text-[var(--m-muted-2)] sm:text-base">{subtitle}</p>}
        </div>

        <div
          className={`mt-12 grid gap-12 ${
            education.length > 0 && work.length > 0 ? 'md:grid-cols-2' : 'max-w-3xl'
          }`}
        >
          {education.length > 0 && (
            <TimelineColumn title="Education" items={education} showTitle={work.length > 0} />
          )}
          {work.length > 0 && (
            <TimelineColumn title="Experience" items={work} showTitle={education.length > 0} />
          )}
        </div>

        {published.length === 0 && (
          <p className="mt-10 rounded-2xl border border-[#20948A]/30 bg-[#20948A]/[0.07] p-6 text-sm text-[var(--m-muted-2)]">
            No experience entries are published yet.
          </p>
        )}
      </div>
    </section>
  );
};

export default MonoTimeline;
