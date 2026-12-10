'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ThemeProjectsProps } from '../../types';
import type { Project } from '@/lib/supabase/types';
import { ProjectDetailsModal } from '@/components/ui/ProjectDetailsModal';
import Reveal from './Reveal';
import { MonoSectionRail } from './MonoSectionRail';

/**
 * Projects as a row of folders on a dock.
 *
 * The folders stand side by side on one line, no overlap and no perspective.
 * As the pointer moves across the row each folder grows by how close it is to
 * the pointer, the one underneath the most and its neighbours a little less, so
 * the row swells and settles like a macOS dock. The same happens when a folder
 * takes keyboard focus, and arrow keys walk the row. Reduced-motion users get
 * the row at rest with a plain hover state instead of the swell.
 *
 * The whole folder is the click target. On touch, where there is no pointer to
 * track, the row becomes a horizontal snap rail and a tap opens the project.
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
 * A folder gradient built from one colour the owner picked: the same three-stop
 * 145 degree shape the theme uses, so a picked colour sits in the row exactly
 * like a built-in one instead of looking pasted on.
 */
function folderGradient(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return FOLDER_GRADIENTS[0];
  const n = parseInt(m[1], 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const mix = (c: number, target: number, amount: number) =>
    Math.round(c + (target - c) * amount);
  const stop = (amount: number) =>
    '#' +
    rgb
      .map((c) => mix(c, 0, amount).toString(16).padStart(2, '0'))
      .join('');
  const top = '#' + rgb.map((c) => mix(c, 255, 0.12).toString(16).padStart(2, '0')).join('');
  return `linear-gradient(145deg,${top} 0%,${stop(0.28)} 55%,${stop(0.62)} 100%)`;
}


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
  // 0 for a folder the pointer is not near, rising to 1 under the pointer.
  const [weights, setWeights] = useState<number[]>([]);
  const rowRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef(0);
  const pendingX = useRef<number | null>(null);
  // Up to five folders share the row. From six they would squeeze until the
  // titles broke, so the row becomes a rail of folders at their own width that
  // scrolls sideways; the swell keeps working across it.
  const rail = projects.length >= 6;
  const [reduceMotion, setReduceMotion] = useState(false);
  // A touch screen has no hover, so the description would never appear: there
  // it simply stays visible.
  const [noHover, setNoHover] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hoverQuery = window.matchMedia('(hover: none)');
    const sync = () => {
      setReduceMotion(motionQuery.matches);
      setNoHover(hoverQuery.matches);
    };
    sync();
    motionQuery.addEventListener('change', sync);
    hoverQuery.addEventListener('change', sync);
    return () => {
      motionQuery.removeEventListener('change', sync);
      hoverQuery.removeEventListener('change', sync);
    };
  }, []);

  /**
   * Dock weighting: a folder under the pointer reaches full weight, and the
   * falloff either side is a cosine, which is smooth at both ends. Nothing here
   * touches layout, so the row cannot shift under the pointer and jitter.
   */
  const updateWeights = useCallback((clientX: number) => {
    const row = rowRef.current;
    if (!row) return;
    const items = Array.from(row.querySelectorAll<HTMLElement>('[data-dock-item]'));
    if (items.length === 0) return;
    const gapFalloff = items[0].offsetWidth * 2.8;
    const next = items.map((item) => {
      const rect = item.getBoundingClientRect();
      const distance = Math.abs(clientX - (rect.left + rect.width / 2));
      if (distance >= gapFalloff) return 0;
      return 0.5 * (1 + Math.cos((Math.PI * distance) / gapFalloff));
    });
    setWeights(next);
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType === 'touch') return;
    pendingX.current = event.clientX;
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      if (pendingX.current !== null) updateWeights(pendingX.current);
    });
  };

  const handlePointerLeave = () => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
    pendingX.current = null;
    setOpenIndex(null);
    setWeights([]);
  };

  /** Keyboard parity: focus magnifies the folder the same way the pointer does. */
  const handleFocus = (index: number) => {
    if (reduceMotion) return;
    setOpenIndex(index);
    setWeights(projects.map((_, i) => {
      const distance = Math.abs(i - index);
      if (distance >= 2.8) return 0;
      return 0.5 * (1 + Math.cos((Math.PI * distance) / 2.8));
    }));
  };

  const handleArrow = (event: React.KeyboardEvent<HTMLElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const row = rowRef.current;
    if (!row) return;
    const items = Array.from(row.querySelectorAll<HTMLElement>('[data-dock-item]'));
    const nextIndex = event.key === 'ArrowRight' ? Math.min(index + 1, items.length - 1) : Math.max(index - 1, 0);
    items[nextIndex]?.focus();
  };

  const scaleFor = (index: number) => {
    if (reduceMotion) return 1;
    const weight = weights[index] ?? 0;
    return 1 + weight * 0.26;
  };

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
        <div className={rail ? 'lg:-mt-20' : undefined}>
        <div
          ref={rowRef}
          className={`mx-auto mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-8 lg:mt-20 lg:items-end lg:gap-6 lg:pb-10 ${
            rail
              ? // Room for the swell inside the scroller: padding is where a
                // scaled folder is allowed to grow before it is clipped, so the
                // extra 32px each side and 80px on top keep it whole.
                'max-w-[1180px] lg:max-w-[1244px] lg:scroll-px-8 lg:px-8 lg:pt-20 lg:snap-x lg:snap-mandatory lg:overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
              : 'max-w-[1180px] lg:snap-none lg:overflow-visible'
          }`}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {projects.map((project, i) => {
            const isOpen = openIndex === i;
            const picked = content?.folderColors?.[project.id];
            const tint = picked || FOLDER_TINTS[i % FOLDER_TINTS.length];
            return (
              <div
                key={project.id}
                data-dock-item
                className={`shrink-0 snap-center w-[74vw] sm:w-[52vw] ${
                  rail ? 'lg:w-[217px] lg:flex-none lg:snap-start' : 'lg:w-0 lg:flex-1'
                }`}
                style={{
                  // The dock swell: a transform only, so the row's layout never
                  // moves and the pointer never lands on a shifting target.
                  transform: `scale(${scaleFor(i).toFixed(4)})`,
                  transformOrigin: 'bottom center',
                  transition: reduceMotion ? 'none' : 'transform 140ms cubic-bezier(.22,.61,.36,1)',
                  zIndex: isOpen ? 40 : 10 + i,
                  willChange: reduceMotion ? undefined : 'transform',
                }}
              >
                <Reveal delayMs={i * 70} className="h-full">
                <article
                  data-folder
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${project.title}`}
                  onClick={() => setSelected(project)}
                  onMouseEnter={() => {
                    setOpenIndex(i);
                    if (!reduceMotion) updateWeights(
                      (() => {
                        const el = rowRef.current?.querySelectorAll<HTMLElement>('[data-dock-item]')[i];
                        if (!el) return 0;
                        const rect = el.getBoundingClientRect();
                        return rect.left + rect.width / 2;
                      })()
                    );
                  }}
                  onFocus={() => handleFocus(i)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setSelected(project);
                      return;
                    }
                    handleArrow(event, i);
                  }}
                  className="group relative h-[280px] w-full cursor-pointer"
                  style={{
                    // Flat, no tilt and no perspective: only a shadow that
                    // deepens under the pointer, which is the plain hover state
                    // when motion is reduced.
                    filter: isOpen
                      ? 'drop-shadow(0 18px 28px rgba(0,0,0,0.45))'
                      : 'drop-shadow(0 10px 18px rgba(0,0,0,0.3))',
                    transition: 'filter 160ms ease-out',
                  }}
                >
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
                        background: picked ? folderGradient(picked) : FOLDER_GRADIENTS[i % FOLDER_GRADIENTS.length],
                        boxShadow: `inset 0 0 0 1px ${tint}55, inset 0 1px 0 rgba(255,255,255,0.16), 0 1px 0 rgba(255,255,255,0.4)`,
                      }}
                    >
                    <div className="absolute inset-0 overflow-hidden">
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
                    <div className="absolute inset-x-0 bottom-0 flex flex-col overflow-hidden px-4 pb-2 pt-6">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 top-0 -z-10"
                        style={{ background: 'linear-gradient(to top, rgba(6,8,8,0.92) 0%, rgba(6,8,8,0.55) 55%, transparent 100%)' }}
                      />
                      <h3 className="line-clamp-2 text-[14px] font-bold leading-snug text-[#F3EADA]">{project.title}</h3>
                      {/* The description and the action appear with the swell.
                          Their space is reserved at rest, so nothing in the row
                          moves when they fade in. Reduced motion shows them
                          without the transition. */}
                      <div
                        className={`mt-1 transition-all duration-200 ease-out ${
                          isOpen || reduceMotion || noHover
                            ? 'translate-y-0 opacity-100'
                            : 'pointer-events-none translate-y-1 opacity-0'
                        }`}
                      >
                        <p className="line-clamp-2 text-[12px] leading-snug text-[#CDBFA9]">
                          {project.short_description}
                        </p>
                      {/* The whole folder is the click target, so the button
                          only appears where it adds something: on the folder
                          that is open, and on the front one, which is the only
                          one fully visible when the row is at rest. */}
                      {(isOpen || i === 0) && (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setSelected(project);
                          }}
                          className="mt-auto inline-flex w-fit items-center gap-2 rounded-[7px] bg-[#EFE4D2] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#12100D] transition-colors hover:bg-[#D8FF4A]"
                        >
                          Details
                          <span aria-hidden="true">→</span>
                        </button>
                      )}
                      </div>
                    </div>
                    </div>
                  </div>
                </article>
                </Reveal>
              </div>
            );
          })}
        </div>
        </div>
      )}
      <ProjectDetailsModal project={selected} isOpen={Boolean(selected)} onClose={() => { setSelected(null); setOpenIndex(null); }} variant="mono" />
    </section>
  );
};

export default MonoProjects;
