'use client';

import React, { useState } from 'react';
import type { ThemeContactProps } from '../../types';
import { parseSocialLinks } from '@/lib/social-utils';
import Contour from './Contour';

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
    'w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-[#F0F0FF] placeholder:text-[#6E6E92] focus:border-[#3C84F6] focus:outline-none';

  return (
    <section id="contact" className="relative overflow-hidden px-4 py-24 sm:px-6 sm:py-32">
      <Contour opacity={0.4} />
      <div className="relative mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
        <div>
          <h2 className="font-display text-[12vw] font-extrabold uppercase leading-none tracking-tighter text-[#F0F0FF] sm:text-[6vw] lg:text-[4.5rem]">
            {content?.title || 'Contact'}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#C0C0DC] sm:text-base">
            {content?.subtitle || content?.description || 'Open to internships and collaborations.'}
          </p>

          <dl className="mt-8 space-y-3 text-sm">
            {settings?.email && (
              <div className="flex items-center gap-3">
                <dt className="text-[#8B8BAD]">Email</dt>
                <dd>
                  <a className="text-[#F0F0FF] hover:text-[#3C84F6]" href={`mailto:${settings.email}`}>
                    {settings.email}
                  </a>
                </dd>
              </div>
            )}
            {settings?.location && (
              <div className="flex items-center gap-3">
                <dt className="text-[#8B8BAD]">Location</dt>
                <dd className="text-[#F0F0FF]">{settings.location}</dd>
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
                    className="inline-flex rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#C0C0DC] transition-colors hover:border-[#3C84F6] hover:text-white"
                  >
                    {social.label || social.platform}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form onSubmit={onSubmit} className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
          <div className="space-y-4">
            <label className="block text-xs uppercase tracking-[0.14em] text-[#8B8BAD]">
              Name
              <input name="name" required className={`mt-2 ${inputClass}`} placeholder="Your name" />
            </label>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#8B8BAD]">
              Email
              <input name="email" type="email" required className={`mt-2 ${inputClass}`} placeholder="you@example.com" />
            </label>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#8B8BAD]">
              Message
              <textarea name="message" required rows={4} className={`mt-2 ${inputClass}`} placeholder="Say hello" />
            </label>
          </div>
          <button
            type="submit"
            disabled={status === 'sending'}
            className="mt-6 w-full rounded-full bg-[#2C67ED] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3C84F6] disabled:opacity-60"
          >
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </button>
          <p role="status" aria-live="polite" className="mt-3 min-h-[1.25rem] text-xs text-[#8B8BAD]">
            {status === 'sent' && 'Message sent. Thank you.'}
            {status === 'error' && (error || 'Something went wrong.')}
          </p>
        </form>
      </div>
    </section>
  );
};

export default AuroraContact;
