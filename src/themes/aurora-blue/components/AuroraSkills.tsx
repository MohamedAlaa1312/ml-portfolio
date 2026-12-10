'use client';

import React from 'react';
import type { ThemeSkillsProps } from '../../types';
import Reveal from './Reveal';

/** Compact skill strip grouped by category, kept on the dark base. */
export const AuroraSkills: React.FC<ThemeSkillsProps> = ({ content, skillsList }) => {
  const skills = (skillsList || []).filter((skill) => skill.enabled !== false);
  const groups = skills.reduce<Record<string, string[]>>((acc, skill) => {
    const key = skill.category || 'Other';
    acc[key] = [...(acc[key] || []), skill.name];
    return acc;
  }, {});

  return (
    <section id="skills" className="relative px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--a-ink)] sm:text-4xl">
          {content?.title || 'Skills'}
        </h2>
        {content?.subtitle && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--a-muted-2)]">{content.subtitle}</p>
        )}
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(groups).map(([category, names], index) => (
            <Reveal key={category} delayMs={index * 60}>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--a-accent-2)]">{category}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {names.map((name) => (
                  <li
                    key={name}
                    className="rounded-full border border-[var(--a-line)] bg-[var(--a-veil)] px-3 py-1.5 text-xs text-[var(--a-ink-3)]"
                  >
                    {name}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AuroraSkills;
