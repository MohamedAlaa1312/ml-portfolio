'use client';

import React from 'react';
import type { ThemeSkillsProps } from '../../types';
import Reveal from './Reveal';
import { MonoSectionRail } from './MonoSectionRail';

/** Compact skill strip grouped by category, kept on the dark base. */
export const MonoSkills: React.FC<ThemeSkillsProps> = ({ content, skillsList }) => {
  const skills = (skillsList || []).filter((skill) => skill.enabled !== false);
  const groups = skills.reduce<Record<string, string[]>>((acc, skill) => {
    const key = skill.category || 'Other';
    acc[key] = [...(acc[key] || []), skill.name];
    return acc;
  }, {});

  return (
    <section id="skills" className="relative px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <MonoSectionRail index="04" label="Skills" metric="Stack" />
        <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#F3EADA] sm:text-4xl">
          {content?.title || 'Skills'}
        </h2>
        {content?.subtitle && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A2937F]">{content.subtitle}</p>
        )}
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(groups).map(([category, names], index) => (
            <Reveal key={category} delayMs={index * 60}>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#F3EADA]">{category}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {names.map((name) => (
                  <li
                    key={name}
                    className="rounded-full border border-[#20948A]/30 bg-white/[0.04] px-3 py-1.5 text-xs text-[#B8AA95]"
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

export default MonoSkills;
