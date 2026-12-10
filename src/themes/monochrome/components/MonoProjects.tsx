'use client';

import React, { useState } from 'react';
import type { ThemeProjectsProps } from '../../types';
import type { Project } from '@/lib/supabase/types';
import { ProjectDetailsModal } from '@/components/ui/ProjectDetailsModal';
import Reveal from './Reveal';
import { MonoSectionRail } from './MonoSectionRail';

/**
 * Projects as a row of overlapping folders.
 *
 * Each project is drawn as a Windows 11 style folder: a tab sitting on top of a
 * rounded body, the project image on the face, and its own colour gradient. The
 * folders are laid in a row where each one is half covered by the next; the one
 * under the pointer opens out to show itself whole while the rest stay tucked.
 * On touch there is no hover, so the row becomes a horizontal snap rail and a
 * folder opens on tap through its Details action.
 */
const FOLDER_GRADIENTS = [
  'linear-gradient(145deg,#1E4B4A 0%,#123032 55%,#0B1E20 100%)',
  'linear-gradient(145deg,#5A2E20 0%,#3A1D16 55%,#1C0F0B 100%)',
  'linear-gradient(145deg,#3E4A1C 0%,#26300F 55%,#141A08 100%)',
  'linear-gradient(145deg,#3A3A42 0%,#232329 55%,#101014 100%)',
  'linear-gradient(145deg,#3D2340 0%,#26152A 55%,#120A14 100%)',
];
const FOLDER_TINTS = ['#20948A', '#C45834', '#B7D24A', '#C9C0AE', '#9A6BB0'];

/**
 * One continuous silhouette: the tab is part of the same cut as the body, so it
 * can never read as a separate block floating behind the card.
 */
const FOLDER_CLIP =
  'polygon(0 40px, 0 26px, 12px 26px, 30px 4px, 52% 4px, 56% 40px, 100% 40px, 100% 100%, 0 100%)';

export const MonoProjects: React.FC<ThemeProjectsProps> = ({ content, projectsList }) => {
  const projects = (projectsList || [])
    .filter((project) => project.status === 'published' && project.enabled !== false)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
  const [selected, setSelected] = useState<Project | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  // One folder width that makes the whole row fit the container with every
  // folder covering exactly half of the one to its left: n*w - (n-1)*w/2 = 100%.
  const count = Math.max(1, projects.length);
  const folderWidth = 100 / (1 + (count - 1) / 2);

  return (
    <section id="projects" className="relative overflow-hidden px-4 py-20 text-[var(--m-ink)] sm:px-6 sm:py-24">
      <div className="mx-auto max-w-[1180px]">
        <MonoSectionRail index="05" label="Projects" metric="Selected work" />
        <h2 className="font-display text-[13vw] font-extrabold uppercase leading-none tracking-tighter text-[var(--m-ink)] sm:text-[8vw] lg:text-[6.5rem]">
          {content?.title || 'Projects'}
        </h2>
        {content?.subtitle && (
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--m-muted)] sm:text-base">{content.subtitle}</p>
        )}
      </div>

      {projects.length === 0 ? (
        <p className="mx-auto mt-12 max-w-[1180px] text-sm text-[var(--m-muted-2)]">No published projects yet.</p>
      ) : (
        <div
          className="mx-auto mt-14 flex max-w-[1180px] snap-x snap-mandatory gap-0 overflow-x-auto pb-8 lg:mt-20 lg:snap-none lg:overflow-visible lg:pb-10"
          onMouseLeave={() => setOpenIndex(null)}
        >
          {projects.map((project, i) => {
            const isOpen = openIndex === i;
            const tint = FOLDER_TINTS[i % FOLDER_TINTS.length];
            return (
              <div
                key={project.id}
                className={`shrink-0 snap-center lg:w-[var(--fw)] ${
                  i === 0 ? 'w-[74vw] sm:w-[52vw] lg:ml-0' : 'w-[74vw] sm:w-[52vw] lg:ml-[calc(var(--fw)/-2)]'
                }`}
                style={{
                  // A shelf of books: every folder the same size, standing on the
                  // same line, each covering half of the one on its left.
                  ['--fw' as string]: `${folderWidth}%`,
                  zIndex: isOpen ? 40 : 10 + i,
                }}
              >
                <Reveal delayMs={i * 70} className="h-full">
                <article
                  data-folder
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${project.title}`}
                  onClick={() => setSelected(project)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setSelected(project);
                    }
                  }}
                  onMouseEnter={() => setOpenIndex(i)}
                  onFocus={() => setOpenIndex(i)}
                  className="group relative h-[356px] w-full cursor-pointer transition-transform duration-[420ms] ease-[cubic-bezier(.16,1,.3,1)]"
                  style={{
                    // Hovering lifts one out and raises it above its neighbour, so
                    // it shows itself whole without resizing the row.
                    transform: isOpen ? 'translateY(-16px) scale(1.16)' : 'none',
                    filter: isOpen
                      ? 'drop-shadow(0 26px 40px rgba(0,0,0,0.85))'
                      : 'drop-shadow(-16px 10px 22px rgba(0,0,0,0.8))',
                  }}
                >
                  {/* the sheet behind: what makes it read as a folder with depth */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-[3%] top-2 bottom-0 rounded-[14px] opacity-80"
                    style={{ background: `linear-gradient(160deg, ${tint}44, rgba(0,0,0,0.5))` }}
                  />
                  {/* beige folder stock: the frame the coloured body sits in */}
                  <div
                    className="relative h-full transition-all duration-[520ms]"
                    style={{
                      clipPath: FOLDER_CLIP,
                      background: 'linear-gradient(180deg,#F7EFE0 0%,#EFE4D2 58%,#E2D3B9 100%)',
                      boxShadow: isOpen
                        ? 'inset 0 1px 0 rgba(255,255,255,0.7), inset 0 -1px 0 rgba(0,0,0,0.12)'
                        : 'inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -1px 0 rgba(0,0,0,0.1)',
                    }}
                  >
                    {/* the fold line under the tab */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-[30px] h-px"
                      style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.14), rgba(0,0,0,0.05) 60%, transparent)' }}
                    />

                    {/* the coloured body: inset, so the beige edge frames it */}
                    <div
                      className="absolute overflow-hidden rounded-[4px]"
                      style={{
                        left: '10px',
                        right: '10px',
                        top: '36px',
                        bottom: '10px',
                        background: FOLDER_GRADIENTS[i % FOLDER_GRADIENTS.length],
                        boxShadow: `inset 0 0 0 1px ${tint}55, inset 0 1px 0 rgba(255,255,255,0.16), 0 1px 0 rgba(255,255,255,0.4)`,
                      }}
                    >
                    <div className="relative h-[150px] w-full overflow-hidden sm:h-[176px]">
                      {project.thumbnail_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={project.thumbnail_url}
                          alt={project.title}
                          className="h-full w-full object-cover transition-transform duration-[700ms] ease-out group-hover:scale-[1.05]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center px-4 text-center text-xs uppercase tracking-[0.2em] text-[#A2937F]">
                          {project.title}
                        </div>
                      )}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{ background: 'linear-gradient(to top, rgba(6,8,8,0.75), transparent 55%)' }}
                      />
                    </div>
                    <div className="flex h-[158px] flex-col gap-2 overflow-hidden px-4 pb-4 pt-3 sm:h-[132px]">
                      <h3 className="text-[15px] font-bold leading-snug text-[#F3EADA]">{project.title}</h3>
                      <p className="line-clamp-2 text-[12.5px] leading-relaxed text-[#CDBFA9]">
                        {project.short_description}
                      </p>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelected(project);
                        }}
                        className="mt-2 inline-flex w-fit items-center gap-2 rounded-[7px] bg-[#EFE4D2] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#12100D] transition-colors hover:bg-[#D8FF4A]"
                      >
                        Details
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                    </div>
                  </div>
                </article>
                </Reveal>
              </div>
            );
          })}
        </div>
      )}
      <ProjectDetailsModal project={selected} isOpen={Boolean(selected)} onClose={() => { setSelected(null); setOpenIndex(null); }} variant="mono" />
    </section>
  );
};

export default MonoProjects;
