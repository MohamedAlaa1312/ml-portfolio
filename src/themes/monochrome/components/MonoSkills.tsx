'use client';

import React from 'react';
import type { ThemeSkillsProps } from '../../types';
import Reveal from './Reveal';
import { MonoSectionRail } from './MonoSectionRail';

/**
 * Skills as the tools they actually live in.
 *
 * Every group gets one shared window frame (same border, same title bar, same
 * mono meta) but the inside is the surface that belongs to that kind of skill: a
 * code editor for languages, a query and its result for databases, a notebook
 * cell for ML work, a terminal for tooling, and a plain listing for anything
 * else. One frame, different contents, so the section reads as a single
 * instrument panel rather than a pile of unrelated gimmicks.
 */
type Variant = 'editor' | 'query' | 'notebook' | 'terminal' | 'listing';

const pickVariant = (category: string): Variant => {
  const c = category.toLowerCase();
  if (/(data ?base|sql|warehouse|postgres|mongo)/.test(c)) return 'query';
  if (/(language|programming|code|software|web|frontend|backend|full.?stack)/.test(c)) return 'editor';
  if (/(machine|deep|ml|ai|model|nlp|vision|framework|library|data science)/.test(c)) return 'notebook';
  if (/(cloud|devops|tool|platform|infra|ops)/.test(c)) return 'terminal';
  return 'listing';
};

const slug = (category: string) =>
  category
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const WINDOW_META: Record<Variant, string> = {
  editor: 'main.py — editor',
  query: 'psql — query',
  notebook: 'analysis.ipynb',
  terminal: 'zsh — 80x24',
  listing: 'stack/',
};

const WindowFrame: React.FC<{ label: string; meta: string; children: React.ReactNode }> = ({
  label,
  meta,
  children,
}) => (
  <div className="flex h-full flex-col border border-[#20948A]/30 bg-[var(--m-panel)] shadow-[0_20px_50px_-30px_rgba(0,0,0,0.9)]">
    <div className="flex items-center gap-2 border-b border-[#20948A]/25 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.22em] text-[var(--m-faint)]">
      <span className="flex gap-1" aria-hidden="true">
        <span className="h-1.5 w-1.5 rounded-full bg-[#D8FF4A]/70" />
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--m-muted)]/50" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#20948A]/70" />
      </span>
      <span className="truncate text-[var(--m-muted)]">{label}</span>
      <span className="ml-auto hidden truncate text-[#6E6E77] sm:inline">{meta}</span>
    </div>
    <div className="flex-1 p-3 font-mono text-[11.5px] leading-relaxed">{children}</div>
  </div>
);

export const MonoSkills: React.FC<ThemeSkillsProps> = ({ content, skillsList }) => {
  const skills = (skillsList || []).filter((skill) => skill.enabled !== false);
  const groups = skills.reduce<Record<string, string[]>>((acc, skill) => {
    const key = skill.category || 'Other';
    acc[key] = [...(acc[key] || []), skill.name];
    return acc;
  }, {});

  return (
    <section id="skills" className="relative px-4 py-20 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-[1180px]">
        <MonoSectionRail index="04" label="Skills" metric="Stack" />
        <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--m-ink)] sm:text-4xl">
          {content?.title || 'Skills'}
        </h2>
        {content?.subtitle && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--m-muted-2)]">{content.subtitle}</p>
        )}

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(groups).map(([category, names], index) => {
            const variant = pickVariant(category);
            const isHuman = /human language|spoken|linguistic/i.test(category);
            return (
              <Reveal key={category} delayMs={index * 60} className="h-full">
                <WindowFrame label={category} meta={WINDOW_META[variant]}>
                  {variant === 'editor' && (
                    <div>
                      {names.map((name, i) => (
                        <div key={name} className="flex gap-3">
                          <span className="w-5 shrink-0 select-none text-right text-[#4E5A58]">{i + 1}</span>
                          <span>
                            <span className="text-[var(--m-acid)]">{isHuman ? 'speak' : 'import'}</span>{' '}
                            <span className="text-[var(--m-ink)]">{name}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {variant === 'query' && (
                    <div>
                      <div className="text-[var(--m-faint)]">
                        <span className="text-[var(--m-acid)]">SELECT</span> skill <span className="text-[var(--m-acid)]">FROM</span> stack
                      </div>
                      <div className="text-[var(--m-faint)]">
                        <span className="text-[var(--m-acid)]">WHERE</span> grp = <span className="text-[var(--m-muted)]">{`'${category.toLowerCase()}'`}</span>;
                      </div>
                      <div className="mt-2 border-t border-[#20948A]/25 pt-2">
                        {names.map((name, i) => (
                          <div key={name} className="flex justify-between gap-3 text-[var(--m-ink-2)]">
                            <span>
                              <span className="mr-2 text-[#4E5A58]">{i + 1} |</span>
                              {name}
                            </span>
                            <span className="text-[var(--m-acid)]/70">ok</span>
                          </div>
                        ))}
                        <div className="mt-1 text-[#6E6E77]">({names.length} rows)</div>
                      </div>
                    </div>
                  )}

                  {variant === 'notebook' && (
                    <div>
                      <div className="text-[#6E6E77]">
                        <span className="text-[#20948A]">In [1]:</span> stack = [
                      </div>
                      {names.map((name) => (
                        <div key={name} className="pl-4 text-[var(--m-ink-2)]">
                          &quot;{name}&quot;,
                        </div>
                      ))}
                      <div className="text-[#6E6E77]">]</div>
                      <div className="mt-2 text-[#6E6E77]">
                        <span className="text-[#20948A]">Out[1]:</span>{' '}
                        <span className="text-[var(--m-muted)]">ready — {names.length} items</span>
                      </div>
                    </div>
                  )}

                  {variant === 'terminal' && (
                    <div>
                      <div className="text-[var(--m-muted)]">
                        <span className="text-[var(--m-acid)]">$</span> ls {slug(category)}/
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-[var(--m-ink-2)]">
                        {names.map((name) => (
                          <span key={name}>{name}</span>
                        ))}
                      </div>
                      <div className="mt-2 text-[#6E6E77]">
                        <span className="text-[var(--m-acid)]">$</span> <span className="animate-pulse">_</span>
                      </div>
                    </div>
                  )}

                  {variant === 'listing' && (
                    <div>
                      {names.map((name) => (
                        <div key={name} className="flex items-center gap-2 text-[var(--m-ink-2)]">
                          <span className="text-[#20948A]">▸</span>
                          {name}
                        </div>
                      ))}
                    </div>
                  )}
                </WindowFrame>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MonoSkills;
