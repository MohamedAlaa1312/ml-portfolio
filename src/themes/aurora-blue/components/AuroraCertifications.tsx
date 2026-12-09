'use client';

import React from 'react';
import type { ThemeCertificationsProps } from '../../types';
import Contour from './Contour';
import Reveal from './Reveal';

/** Certifications stay on the dark base, one card per credential. */
export const AuroraCertifications: React.FC<ThemeCertificationsProps> = ({ content, certificationsList }) => {
  const items = (certificationsList || [])
    .filter((cert) => cert.status === 'published' && cert.enabled !== false)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

  return (
    <section id="certifications" className="relative overflow-hidden px-4 py-24 sm:px-6 sm:py-32">
      <Contour opacity={0.3} />
      <div className="relative mx-auto max-w-6xl">
        <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[#F6EFEF] sm:text-4xl">
          {content?.title || 'Certifications'}
        </h2>
        {content?.subtitle && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A08E92]">{content.subtitle}</p>
        )}

        {items.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-[#A08E92]">
            No certifications are published yet.
          </p>
        ) : (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((cert, index) => (
              <Reveal as="li" key={cert.id} delayMs={index * 50}>
                <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#FF2E4D]">{cert.issuer}</p>
                  <h3 className="mt-2 text-base font-semibold leading-snug text-[#F6EFEF]">{cert.title}</h3>
                  <p className="mt-2 text-xs text-[#A08E92]">{cert.issue_date}</p>
                  {cert.credential_url && (
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#F6EFEF] transition-colors hover:border-[#FF2E4D] hover:text-white"
                    >
                      Verify
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default AuroraCertifications;
