'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ThemeCertificationsProps } from '../../types';
import type { Certification } from '@/lib/supabase/types';
import Contour from './Contour';
import Reveal from './Reveal';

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
        <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#FAFAFA] sm:text-4xl">
          {content?.title || 'Certifications'}
        </h2>
        {content?.subtitle && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#8A8A93]">{content.subtitle}</p>
        )}

        {items.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-[#8A8A93]">
            No certifications are published yet.
          </p>
        ) : (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((cert, index) => {
              const image = imageOf(cert);
              return (
                <Reveal as="li" key={cert.id} delayMs={index * 50}>
                  <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    {image ? (
                      <button
                        type="button"
                        onClick={() => setOpenCert(cert)}
                        className="group relative block w-full overflow-hidden rounded-xl border border-white/10 bg-black/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAFAFA]"
                        aria-label={`Open certificate: ${cert.title}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={image}
                          alt={`${cert.title} certificate`}
                          className="aspect-[4/3] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                          loading="lazy"
                        />
                        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-8 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAFAFA]">
                          <span>View</span>
                          <span aria-hidden="true">↗</span>
                        </span>
                      </button>
                    ) : null}

                    <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-[#FAFAFA]">{cert.issuer}</p>
                    <h3 className="mt-2 text-base font-semibold leading-snug text-[#FAFAFA]">{cert.title}</h3>
                    <p className="mt-2 text-xs text-[#8A8A93]">{cert.issue_date}</p>
                    {cert.credential_url && (
                      <a
                        href={cert.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#F4F4F5]/50 bg-[#F4F4F5]/15 px-3 py-1.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:border-[#FAFAFA] hover:bg-[#F4F4F5]/25 hover:text-[#0A0A0B]"
                      >
                        Verify
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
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
            className="relative w-full max-w-4xl rounded-2xl border border-white/10 bg-[#0E0E10] p-4 shadow-[0_40px_120px_-40px_rgba(255,255,255,0.4)] sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#FAFAFA]">{openCert.issuer}</p>
                <h3 className="mt-1 text-lg font-semibold text-[#FAFAFA]">{openCert.title}</h3>
                <p className="mt-1 text-xs text-[#8A8A93]">{openCert.issue_date}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#FAFAFA] transition-colors hover:border-[#FAFAFA] hover:text-white"
              >
                Close
              </button>
            </div>

            {openImage && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={openImage}
                alt={`${openCert.title} certificate, full size`}
                className="mt-4 max-h-[70vh] w-full rounded-xl border border-white/10 bg-black/40 object-contain"
              />
            )}

            {openCert.credential_url && (
              <a
                href={openCert.credential_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F5] px-4 py-2 text-xs font-semibold text-[#0A0A0B] transition-colors hover:bg-[#FFFFFF]"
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
