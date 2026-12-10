'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ThemeCertificationsProps } from '../../types';
import type { Certification } from '@/lib/supabase/types';
import Contour from './Contour';
import Reveal from './Reveal';
import { MonoSectionRail } from './MonoSectionRail';

/**
 * Certifications on the dark base. A credential that carries an image shows the
 * certificate itself as the card thumbnail and opens in a lightbox; a credential
 * without an image falls back to the text card. Either way the issuer, the date
 * and the verify link stay visible.
 */
export const MonoCertifications: React.FC<ThemeCertificationsProps> = ({ content, certificationsList }) => {
  const items = (certificationsList || [])
    .filter((cert) => cert.status === 'published' && cert.enabled !== false)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

  const [openCert, setOpenCert] = useState<Certification | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const imageOf = (cert: Certification) => cert.image_url || cert.image || '';

  const close = useCallback(() => setOpenCert(null), []);

  useEffect(() => {
    if (!openCert) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openCert, close]);

  const openImage = openCert ? imageOf(openCert) : '';

  return (
    <section id="certifications" className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-24">
      <Contour opacity={0.3} />
      <div className="relative mx-auto max-w-6xl">
        <MonoSectionRail index="06" label="Certifications" />
        <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--m-ink)] sm:text-4xl">
          {content?.title || 'Certifications'}
        </h2>
        {content?.subtitle && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--m-muted-2)]">{content.subtitle}</p>
        )}

        {items.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-[#20948A]/30 bg-[#20948A]/[0.07] p-6 text-sm text-[var(--m-muted-2)]">
            No certifications are published yet.
          </p>
        ) : (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((cert, index) => {
              const image = imageOf(cert);
              return (
                <Reveal as="li" key={cert.id} delayMs={index * 50}>
                  <div className="flex h-full flex-col rounded-2xl border border-[#20948A]/30 bg-[#20948A]/[0.07] p-4">
                    {image ? (
                      <button
                        type="button"
                        onClick={() => setOpenCert(cert)}
                        className="group relative block w-full overflow-hidden rounded-xl border border-[#20948A]/30 bg-black/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-ink)]"
                        aria-label={`Open certificate: ${cert.title}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={image}
                          alt={`${cert.title} certificate`}
                          className="aspect-[4/3] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                          loading="lazy"
                        />
                        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-8 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--m-ink)]">
                          <span>View</span>
                          <span aria-hidden="true">↗</span>
                        </span>
                      </button>
                    ) : null}

                    <p className="mt-4 break-words text-[11px] uppercase leading-relaxed tracking-[0.12em] text-[var(--m-ink)]">
                      {cert.issuer}
                    </p>
                    <h3 className="mt-2 text-base font-semibold leading-snug text-[var(--m-ink)]">{cert.title}</h3>
                    <p className="mt-2 text-xs text-[var(--m-muted-2)]">{cert.issue_date}</p>
                    {cert.description && (
                      <p className="mt-3 text-xs leading-relaxed text-[var(--m-muted-2)]">{cert.description}</p>
                    )}
                    <div className="mt-auto pt-4">
                      {cert.credential_url && (
                        <a
                          href={cert.credential_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-fit items-center gap-1.5 rounded-[7px] border border-[var(--m-paper)]/50 bg-[var(--m-paper)]/15 px-3 py-1.5 text-xs font-semibold text-[var(--m-ink)] transition-colors hover:border-[var(--m-ink)] hover:bg-[var(--m-paper)]/25 hover:text-[var(--m-bg)]"
                        >
                          Verify
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        )}
      </div>

      {openCert && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Certificate: ${openCert.title}`}
          onClick={close}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl border border-[#20948A]/30 bg-[var(--m-panel)] p-4 shadow-[0_40px_120px_-40px_rgba(255,255,255,0.4)] sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--m-ink)]">{openCert.issuer}</p>
                <h3 className="mt-1 text-lg font-semibold text-[var(--m-ink)]">{openCert.title}</h3>
                <p className="mt-1 text-xs text-[var(--m-muted-2)]">{openCert.issue_date}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                className="rounded-[7px] border border-[#20948A]/35 px-3 py-1.5 text-xs font-semibold text-[var(--m-ink)] transition-colors hover:border-[var(--m-ink)] hover:text-[var(--m-ink)]"
              >
                Close
              </button>
            </div>

            {openImage && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={openImage}
                alt={`${openCert.title} certificate, full size`}
                className="mt-4 max-h-[70vh] w-full rounded-xl border border-[#20948A]/30 bg-black/40 object-contain"
              />
            )}

            {openCert.credential_url && (
              <a
                href={openCert.credential_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-[7px] bg-[var(--m-ink)] px-4 py-2 text-xs font-semibold text-[var(--m-bg)] transition-opacity hover:opacity-85"
              >
                Verify credential
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default MonoCertifications;
