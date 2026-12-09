'use client';

import React, { useCallback, useRef, useState } from 'react';
import type { ThemeProjectsProps } from '../../types';
import type { Project } from '@/lib/supabase/types';
import { ProjectDetailsModal } from '@/components/ui/ProjectDetailsModal';
import Reveal from './Reveal';
import { MonoSectionRail } from './MonoSectionRail';

/**
 * Projects on the light section. A horizontal snap carousel with round arrow
 * buttons; the cards reuse the existing project detail modal so nothing about
 * the project data model changes.
 */
export const MonoProjects: React.FC<ThemeProjectsProps> = ({ content, projectsList }) => {
  const projects = (projectsList || [])
    .filter((project) => project.status === 'published' && project.enabled !== false)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);

  const scrollByCard = useCallback((direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>('[data-project-card]');
    const amount = card ? card.offsetWidth + 24 : track.clientWidth * 0.8;
    track.scrollBy({ left: direction * amount, behavior: 'smooth' });
  }, []);

  return (
    <section
      id="projects"
      className="relative px-4 py-20 text-[#F3EADA] sm:px-6 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <MonoSectionRail index="05" label="Projects" metric="Selected work" />
            <h2 className="font-display text-[13vw] font-extrabold uppercase leading-none tracking-tighter text-[#F3EADA] sm:text-[8vw] lg:text-[6.5rem]">
              {content?.title || 'Projects'}
            </h2>
            {content?.subtitle && (
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#B8AA95] sm:text-base">{content.subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Previous projects"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EFE4D2] text-[#12100D] transition-colors hover:bg-[#FFF7E8]"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Next projects"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EFE4D2] text-[#12100D] transition-colors hover:bg-[#FFF7E8]"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        {projects.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-[#20948A]/30 bg-[#20948A]/[0.07] p-6 text-sm text-[#B8AA95]">
            No projects are published yet.
          </p>
        ) : (
          <div
            ref={trackRef}
            className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {projects.map((project, index) => {
              const image = project.thumbnail_url || project.thumbnail || project.gallery_urls?.[0] || null;
              return (
                <Reveal
                  key={project.id}
                  delayMs={index * 60}
                  className="w-[85%] shrink-0 snap-start sm:w-[46%] lg:w-[31.5%]"
                >
                  <article
                    data-project-card="true"
                    className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#20948A]/30 bg-[#20948A]/[0.07] transition-colors hover:border-white/25"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0F1A1A]">
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image}
                          alt={`${project.title} preview`}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center px-4 text-center text-xs uppercase tracking-[0.2em] text-[#A2937F]">
                          {project.title}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-lg font-bold leading-snug text-[#F3EADA]">{project.title}</h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#B8AA95]">
                        {project.short_description}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelected(project)}
                        className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-[#EFE4D2] px-4 py-2 text-xs font-semibold text-[#12100D] transition-colors hover:bg-[#FFF7E8]"
                      >
                        Details
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>

      <ProjectDetailsModal project={selected} isOpen={Boolean(selected)} onClose={() => setSelected(null)} />
    </section>
  );
};

export default MonoProjects;
