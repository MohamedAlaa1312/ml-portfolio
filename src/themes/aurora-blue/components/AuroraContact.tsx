'use client';

import React, { useState } from 'react';
import type { ThemeContactProps } from '../../types';
import { parseSocialLinks } from '@/lib/social-utils';
import Contour from './Contour';
import Reveal from './Reveal';

type Status = 'idle' | 'sending' | 'sent' | 'error';

/** Contact block: details, social links and the same /api/contact endpoint. */
export const AuroraContact: React.FC<ThemeContactProps> = ({ content, settings }) => {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const socials = parseSocialLinks(settings?.social_links).filter((item) => item.enabled && item.status !== 'archived');

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus('sending');
    setError(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          message: data.get('message'),
        }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(payload.error || 'Could not send the message.');
      }
      setStatus('sent');
      form.reset();
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Could not send the message.');
    }
  };

  const inputClass =
    'w-full rounded-2xl border border-[var(--a-line)] bg-[var(--a-veil)] px-4 py-3 text-sm text-[var(--a-ink)] placeholder:text-[var(--a-muted-3)] focus:border-[var(--a-accent-2)] focus:outline-none';

  return (
    <section id="contact" className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-24">
      <Contour opacity={0.4} />
      <Reveal className="relative mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
        <div>
          <h2 className="font-display text-[12vw] font-extrabold uppercase leading-none tracking-tighter text-[var(--a-ink)] sm:text-[6vw] lg:text-[4.5rem]">
            {content?.title || 'Contact'}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--a-ink-3)] sm:text-base">
            {content?.subtitle || content?.description || 'Open to internships and collaborations.'}
          </p>

          <dl className="mt-8 space-y-3 text-sm">
            {settings?.email && (
              <div className="flex items-center gap-3">
                <dt className="text-[var(--a-muted-2)]">Email</dt>
                <dd>
                  <a className="text-[var(--a-ink)] hover:text-[var(--a-accent-2)]" href={`mailto:${settings.email}`}>
                    {settings.email}
                  </a>
                </dd>
              </div>
            )}
            {settings?.location && (
              <div className="flex items-center gap-3">
                <dt className="text-[var(--a-muted-2)]">Location</dt>
                <dd className="text-[var(--a-ink)]">{settings.location}</dd>
              </div>
            )}
          </dl>

          {socials.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2">
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.url}
                    target={social.url.startsWith('mailto:') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    className="inline-flex rounded-full border border-[var(--a-line)] bg-[var(--a-veil)] px-4 py-2 text-xs font-medium text-[var(--a-ink-3)] transition-colors hover:border-[var(--a-accent-2)] hover:text-[var(--a-ink)]"
                  >
                    {social.label || social.platform}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form onSubmit={onSubmit} className="rounded-3xl border border-[var(--a-line)] bg-[var(--a-card)] p-6 sm:p-8">
          <div className="space-y-4">
            <label className="block text-xs uppercase tracking-[0.14em] text-[var(--a-muted-2)]">
              Name
              <input name="name" required className={`mt-2 ${inputClass}`} placeholder="Your name" />
            </label>
            <label className="block text-xs uppercase tracking-[0.14em] text-[var(--a-muted-2)]">
              Email
              <input name="email" type="email" required className={`mt-2 ${inputClass}`} placeholder="you@example.com" />
            </label>
            <label className="block text-xs uppercase tracking-[0.14em] text-[var(--a-muted-2)]">
              Message
              <textarea name="message" required rows={4} className={`mt-2 ${inputClass}`} placeholder="Say hello" />
            </label>
          </div>
          <button
            type="submit"
            disabled={status === 'sending'}
            className="mt-6 w-full rounded-full bg-[var(--a-accent-3)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--a-accent-2)] disabled:opacity-60"
          >
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </button>
          <p role="status" aria-live="polite" className="mt-3 min-h-[1.25rem] text-xs text-[var(--a-muted-2)]">
            {status === 'sent' && 'Message sent. Thank you.'}
            {status === 'error' && (error || 'Something went wrong.')}
          </p>
        </form>
      </Reveal>
    </section>
  );
};

export default AuroraContact;
