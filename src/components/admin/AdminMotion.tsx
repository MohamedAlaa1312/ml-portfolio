'use client';

import React, { useEffect, useState } from 'react';

/**
 * Admin ambience: a soft neon glow that follows the cursor plus scroll-triggered
 * reveals on the console's cards and rows, matching the public site's motion.
 *
 * Reveal styles are applied inline rather than as classes so a React re-render
 * cannot strip them, the observer rescans as admin content arrives, and a safety
 * timer reveals anything still hidden. With reduced motion, or without JS, every
 * control stays visible and in place.
 */
export const AdminMotion: React.FC = () => {
  const [drift, setDrift] = useState({ x: 0, y: 0 });

  // Pointer parallax on the glow, desktop pointers only.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduce || !fine) return;

    let frame = 0;
    const onMove = (event: MouseEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        setDrift({
          x: (event.clientX / window.innerWidth - 0.5) * 2,
          y: (event.clientY / window.innerHeight - 0.5) * 2,
        });
      });
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // Scroll reveals for the console's cards and rows.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const main = document.querySelector('main');
    if (!main) return;

    const selector = 'section, article, [class*="rounded-2xl"], [class*="rounded-xl"]';
    const show = (element: HTMLElement) => {
      element.style.opacity = '1';
      element.style.transform = 'none';
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            show(entry.target as HTMLElement);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.04 }
    );

    let stagger = 0;
    const scan = () => {
      const all = Array.from(main.querySelectorAll<HTMLElement>(selector));
      const targets = all.filter((element) => {
        const parentMatch = element.parentElement?.closest(selector);
        return !(parentMatch && main.contains(parentMatch));
      });

      targets.forEach((element) => {
        if (element.dataset.adminReveal === '1') return;
        element.dataset.adminReveal = '1';
        const box = element.getBoundingClientRect();
        const inView = box.top < window.innerHeight && box.bottom > 0;
        if (inView) {
          show(element);
          return;
        }
        element.style.opacity = '0';
        element.style.transform = 'translateY(14px)';
        element.style.transition =
          'opacity 620ms cubic-bezier(0.22, 0.61, 0.36, 1), transform 620ms cubic-bezier(0.22, 0.61, 0.36, 1)';
        element.style.transitionDelay = `${Math.min(stagger * 35, 240)}ms`;
        stagger += 1;
        observer.observe(element);
      });
    };

    scan();
    const mutations = new MutationObserver(() => scan());
    mutations.observe(main, { childList: true, subtree: true });
    const timers = [400, 1200, 2500].map((delay) => window.setTimeout(scan, delay));
    const safety = window.setTimeout(() => {
      main.querySelectorAll<HTMLElement>('[data-admin-reveal="1"]').forEach(show);
    }, 6000);

    return () => {
      mutations.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(safety);
      observer.disconnect();
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute left-1/2 top-1/3 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,46,77,0.16),rgba(255,46,77,0.05)_45%,transparent_70%)] blur-3xl transition-transform duration-500 ease-out"
        style={{ transform: `translate3d(calc(-50% + ${drift.x * 28}px), ${drift.y * 20}px, 0)` }}
      />
    </div>
  );
};

export default AdminMotion;
