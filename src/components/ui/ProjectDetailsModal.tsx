'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import type { Project } from '@/lib/supabase/types';
import { Button } from './Button';

export interface ProjectDetailsModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  /** 'mono' renders the dialog in the Monochrome theme tokens instead of Neon Ember colours. */
  variant?: 'default' | 'mono';
}

export const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({
  project,
  isOpen,
  onClose,
  variant = 'default',
}) => {
  const mono = variant === 'mono';
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  // Extract all photos (thumbnail + gallery)
  const photos = useMemo(() => {
    if (!project) return [];
    const list: string[] = [];
    const thumb = project.thumbnail_url || project.thumbnail;
    if (thumb) list.push(thumb);
    if (Array.isArray(project.gallery_urls)) {
      project.gallery_urls.forEach((url) => {
        if (url && !list.includes(url)) {
          list.push(url);
        }
      });
    }
    return list;
  }, [project]);

  // Reset active image on project change or open
  useEffect(() => {
    setActiveImageIndex(0);
  }, [project?.id, isOpen]);

  // Next & Previous image handlers
  const handlePrev = useCallback(() => {
    if (photos.length <= 1) return;
    setActiveImageIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  }, [photos.length]);

  const handleNext = useCallback(() => {
    if (photos.length <= 1) return;
    setActiveImageIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  }, [photos.length]);

  // Keyboard navigation: Escape to close, Arrows for photo carousel
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Keyboard containment: move focus into the dialog, keep Tab inside it, and
    // hand focus back to whatever opened it when it closes.
    const opener = document.activeElement as HTMLElement | null;
    const focusables = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        ) || []
      ).filter((element) => element.offsetParent !== null);

    const focusFirst = () => focusables()[0]?.focus();
    const frame = window.requestAnimationFrame(focusFirst);

    const trapTab = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', trapTab);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keydown', trapTab);
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = originalOverflow;
      opener?.focus?.();
    };
  }, [isOpen, onClose, handlePrev, handleNext]);

  if (!isOpen || !project) return null;

  const currentPhoto = photos[activeImageIndex] || null;
  const descriptionText = project.full_description?.trim() || project.short_description?.trim() || '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-8 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto"
    >
      {/* Clickable Backdrop */}
      <div
        className="fixed inset-0 -z-10"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div
        ref={dialogRef}
        className={`relative w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col my-auto ${mono ? 'bg-[var(--m-bg)] border border-[var(--m-line)] text-[var(--m-ink)]' : 'bg-[var(--a-panel)] border border-[var(--a-line-strong)] text-[var(--a-ink)]'}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header Bar */}
        <div className={`flex items-center justify-between px-5 sm:px-6 py-4 backdrop-blur shrink-0 ${mono ? 'bg-[var(--m-surface-2)]/95 border-b border-[var(--m-line)]' : 'bg-[var(--a-bg)]/90 border-b border-[var(--a-line)]'}`}>
          <div className="flex items-center gap-2.5 min-w-0 pr-3">
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${mono ? 'bg-[var(--m-petrol)]' : 'bg-[var(--a-accent-2)] animate-pulse'}`} />
            <span className={`text-xs font-mono uppercase tracking-widest font-bold shrink-0 ${mono ? 'text-[var(--m-petrol)]' : 'text-[var(--a-accent-2)]'}`}>
              PROJECT SPECIFICATION
            </span>
            {project.featured && (
              <span className={`hidden sm:inline-block px-2 py-0.5 rounded-[4px] text-[10px] font-mono uppercase tracking-wider ${mono ? 'bg-[var(--m-petrol)]/15 text-[var(--m-petrol)] border border-[var(--m-petrol)]/35' : 'bg-[var(--a-accent)]/15 text-[var(--a-accent-2)] border border-[var(--a-accent)]/30'}`}>
                ★ FEATURED
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project modal"
            className={`w-8 h-8 rounded-[7px] flex items-center justify-center transition-colors font-mono text-sm ${mono ? 'bg-[var(--m-field)] hover:bg-[var(--m-line-soft)] border border-[var(--m-line)] text-[var(--m-muted)] hover:text-[var(--m-ink)]' : 'bg-[var(--a-veil)] hover:bg-[var(--a-veil-strong)] border border-[var(--a-line)] text-[var(--a-muted)] hover:text-[var(--a-ink)]'}`}
          >
            ✕
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-6 flex-1">
          {/* Main Visual Showcase / Photo Carousel */}
          {photos.length > 0 ? (
            <div className="space-y-3">
              <div className={`relative aspect-[16/9] w-full rounded-xl overflow-hidden group select-none ${mono ? 'bg-[var(--m-panel)] border border-[var(--m-line)]' : 'bg-[#06080D] border border-[var(--a-line)]'}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentPhoto!}
                  alt={`${project.title} - Preview ${activeImageIndex + 1}`}
                  className="w-full h-full object-cover filter contrast-[1.02] transition-transform duration-300"
                />

                {/* Photo Carousel Controls (if multiple photos) */}
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 hover:scale-105"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center transition-all opacity-80 group-hover:opacity-100 hover:scale-105"
                    >
                      ›
                    </button>

                    <div className={`absolute bottom-3 right-3 px-2.5 py-1 rounded-[6px] backdrop-blur text-[11px] font-mono ${mono ? 'bg-[var(--m-bg)]/85 border border-[var(--m-line)] text-[var(--m-muted)]' : 'bg-black/75 border border-[var(--a-line)] text-[var(--a-ink-3)]'}`}>
                      {activeImageIndex + 1} / {photos.length}
                    </div>
                  </>
                )}
              </div>

              {/* Horizontal Thumbnails Reel (if multiple photos) */}
              {photos.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1.5 pt-1">
                  {photos.map((photoUrl, idx) => {
                    const isActive = idx === activeImageIndex;
                    return (
                      <button
                        key={photoUrl + idx}
                        type="button"
                        onClick={() => setActiveImageIndex(idx)}
                        className={`relative aspect-[16/9] w-20 sm:w-24 rounded-lg overflow-hidden border transition-all shrink-0 ${
                          isActive
                            ? mono
                              ? 'border-[var(--m-petrol)] ring-2 ring-[var(--m-petrol)]/30 scale-[1.02]'
                              : 'border-[var(--a-accent-2)] ring-2 ring-[var(--a-accent-2)]/30 scale-[1.02]'
                            : mono
                              ? 'border-[var(--m-line)] opacity-60 hover:opacity-100'
                              : 'border-[var(--a-line-strong)] opacity-60 hover:opacity-100 hover:border-[var(--a-line-strong)]'
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photoUrl}
                          alt={`Thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className={`aspect-[16/9] w-full rounded-xl border border-dashed flex items-center justify-center font-mono text-xs uppercase tracking-wider ${mono ? 'bg-[var(--m-surface-2)] border-[var(--m-line)] text-[var(--m-faint)]' : 'bg-[var(--a-bg)] border-[var(--a-line-strong)] text-[var(--a-muted-2)]'}`}>
              No Preview Graphic Available
            </div>
          )}

          {/* Title & Overview */}
          <div className="space-y-3 pt-1">
            <h2 id="project-modal-title" className={`text-2xl sm:text-3xl font-bold tracking-tight leading-tight ${mono ? 'text-[var(--m-ink)]' : 'text-[var(--a-ink)]'}`}>
              {project.title}
            </h2>

            {project.short_description && (
              <p className={`text-sm sm:text-base leading-relaxed font-mono ${mono ? 'text-[var(--m-muted)]' : 'text-[var(--a-ink-warm)]/90'}`}>
                {project.short_description}
              </p>
            )}
          </div>

          {/* Full Detailed Description */}
          {descriptionText && (
            <div className={`space-y-2 pt-2 border-t ${mono ? 'border-[var(--m-line-soft)]' : 'border-[var(--a-line)]'}`}>
              <h3 className={`text-xs font-mono uppercase tracking-widest font-bold ${mono ? 'text-[var(--m-muted-2)]' : 'text-[var(--a-muted)]'}`}>
                Detailed Implementation & Architecture
              </h3>
              <div className={`text-xs sm:text-sm leading-relaxed space-y-3 whitespace-pre-line font-sans ${mono ? 'text-[var(--m-ink-2)]' : 'text-[var(--a-ink-3)]'}`}>
                {descriptionText}
              </div>
            </div>
          )}

          {/* Technologies Stack */}
          {project.technologies && project.technologies.length > 0 && (
            <div className={`space-y-2 pt-2 border-t ${mono ? 'border-[var(--m-line-soft)]' : 'border-[var(--a-line)]'}`}>
              <h3 className={`text-xs font-mono uppercase tracking-widest font-bold ${mono ? 'text-[var(--m-muted-2)]' : 'text-[var(--a-muted)]'}`}>
                Technologies, Libraries & Infrastructure
              </h3>
              <div className="flex flex-wrap gap-2 pt-1">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className={`px-2.5 py-1 rounded-[6px] border text-xs font-mono ${mono ? 'bg-[var(--m-field)] border-[var(--m-line)] text-[var(--m-ink)]' : 'bg-[var(--a-panel)] border-[var(--a-line)] text-[var(--a-ink-2)]'}`}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Action Bar Footer */}
        <div className={`px-5 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 ${mono ? 'bg-[var(--m-surface-2)]/95 border-t border-[var(--m-line)]' : 'bg-[var(--a-bg)]/90 border-t border-[var(--a-line)]'}`}>
          <div className={`text-[11px] font-mono hidden sm:block ${mono ? 'text-[var(--m-muted-2)]' : 'text-[var(--a-muted)]'}`}>
            <span>Slug: #{project.slug}</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-mono font-bold rounded-[7px] transition-all w-full sm:w-auto ${mono ? 'bg-[var(--m-field)] hover:bg-[var(--m-line-soft)] border border-[var(--m-line)] text-[var(--m-ink)]' : 'bg-[var(--a-veil)] hover:bg-[var(--a-veil-strong)] border border-[var(--a-line-strong)] text-[var(--a-ink-2)] hover:text-[var(--a-ink)]'}`}
              >
                <span>Code Repository</span>
                <span>↗</span>
              </a>
            )}

            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-mono font-bold rounded-[7px] transition-all w-full sm:w-auto ${mono ? 'bg-[var(--m-ink)] hover:opacity-85 text-[var(--m-bg)]' : 'bg-[var(--a-accent)] hover:bg-[var(--a-accent-2)] text-[var(--a-surface)] shadow-lg shadow-[var(--a-accent)]/20'}`}
              >
                <span>Live Deployment</span>
                <span>↗</span>
              </a>
            )}

            {mono ? (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-[7px] border border-[var(--m-line)] bg-[var(--m-field)] px-4 py-2 text-xs font-mono font-bold text-[var(--m-ink)] transition-colors hover:bg-[var(--m-line-soft)]"
              >
                Close
              </button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                className="text-xs font-mono"
              >
                Close
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
