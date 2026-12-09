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

export const MonoProjects: React.FC<ThemeProjectsProps> = ({ content, projectsList }) => {
  const projects = (projectsList || [])
    .filter((project) => project.status === 'published' && project.enabled !== false)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
  const [selected, setSelected] = useState<Project | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="projects" className="relative overflow-hidden px-4 py-20 text-[#F3EADA] sm:px-6 sm:py-24">
      <div className="mx-auto max-w-[1180px]">
        <MonoSectionRail index="05" label="Projects" metric="Selected work" />
        <h2 className="font-display text-[13vw] font-extrabold uppercase leading-none tracking-tighter text-[#F3EADA] sm:text-[8vw] lg:text-[6.5rem]">
          {content?.title || 'Projects'}
        </h2>
        {content?.subtitle && (
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#B8AA95] sm:text-base">{content.subtitle}</p>
        )}
      </div>

      {projects.length === 0 ? (
        <p className="mx-auto mt-12 max-w-[1180px] text-sm text-[#A2937F]">No published projects yet.</p>
      ) : (
        <div
          className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-6 lg:mt-16 lg:snap-none lg:overflow-visible lg:pb-0"
          onMouseLeave={() => setOpenIndex(null)}
        >
          {projects.map((project, i) => {
            const isOpen = openIndex === i;
            const tint = FOLDER_TINTS[i % FOLDER_TINTS.length];
            return (
              <Reveal
                key={project.id}
                delayMs={i * 70}
                className="shrink-0 snap-center lg:shrink"
              >
                <article
                  data-folder
                  onMouseEnter={() => setOpenIndex(i)}
                  onFocus={() => setOpenIndex(i)}
                  className="group relative h-full w-[78vw] shrink-0 pt-4 transition-all duration-[520ms] ease-[cubic-bezier(.16,1,.3,1)] sm:w-[60vw] lg:w-auto lg:shrink"
                  style={{
                    flexBasis: undefined,
                    marginLeft: undefined,
                    // Overlap: each folder tucks half under the next; the open
                    // one claims the room and rises above the row.
                    ...(typeof window !== 'undefined' && window.innerWidth >= 1024
                      ? { marginLeft: i === 0 ? 0 : isOpen ? '-6%' : '-22%', zIndex: isOpen ? 30 : 10 + i }
                      : {}),
                  }}
                >
                  {/* folder tab */}
                  <div
                    aria-hidden="true"
                    className="absolute left-5 top-0 h-[18px] w-[44%] rounded-t-[10px] transition-all duration-500"
                    style={{
                      background: FOLDER_GRADIENTS[i % FOLDER_GRADIENTS.length],
                      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.16), inset 0 -8px 12px -8px ${tint}`,
                    }}
                  />
                  {/* folder body */}
                  <div
                    className="relative overflow-hidden rounded-[18px] rounded-tl-[6px] border transition-all duration-[520ms]"
                    style={{
                      background: FOLDER_GRADIENTS[i % FOLDER_GRADIENTS.length],
                      borderColor: isOpen ? tint : 'rgba(32,148,138,0.28)',
                      boxShadow: isOpen
                        ? `0 30px 70px -30px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,255,255,0.14), 0 0 0 1px ${tint}55`
                        : '0 20px 50px -30px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.1)',
                      transform: isOpen ? 'translateY(-6px)' : 'translateY(0)',
                    }}
                  >
                    {/* the folder's content: the project image on the face */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      {project.thumbnail_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={(project.thumbnail_url) as string}
                          alt={project.title}
                          className="h-full w-full object-cover transition-transform duration-[700ms] ease-out group-hover:scale-[1.06]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center px-4 text-center text-xs uppercase tracking-[0.2em] text-[#A2937F]">
                          {project.title}
                        </div>
                      )}
                      {/* the sheet of the folder lifting slightly */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-3 bottom-0 h-8 rounded-t-[10px] opacity-70 transition-transform duration-500 group-hover:-translate-y-1"
                        style={{ background: `linear-gradient(to top, ${tint}33, transparent)` }}
                      />
                    </div>

                    <div className="flex flex-col gap-2 p-5">
                      <h3 className="text-base font-bold leading-snug text-[#F3EADA]">{project.title}</h3>
                      <p className="line-clamp-2 text-[13px] leading-relaxed text-[#B8AA95]">
                        {project.short_description}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelected(project)}
                        className="mt-3 inline-flex w-fit items-center gap-2 rounded-full bg-[#EFE4D2] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#12100D] transition-colors hover:bg-[#D8FF4A]"
                      >
                        Details
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
      <ProjectDetailsModal project={selected} isOpen={Boolean(selected)} onClose={() => setSelected(null)} />
    </section>
  );
};

export default MonoProjects;
