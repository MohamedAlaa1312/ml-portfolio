'use client';

import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  as?: 'div' | 'li' | 'section';
}

/**
 * Scroll-reveal wrapper for the second theme: content is uncovered by a
 * clip-path wipe from the baseline, with no vertical float, so the motion reads
 * as a mechanical reveal rather than the dark-red theme's fade-and-lift.
 *
 * It measures geometry on scroll instead of using IntersectionObserver: a
 * clipped ancestor (a revealed section wrapping revealed cards) zeroes the
 * intersection rect and would deadlock every nested reveal.
 */
export const Reveal: React.FC<RevealProps> = ({ children, className = '', delayMs = 0, as = 'div' }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setShown(true);
      return;
    }

    let done = false;
    const check = () => {
      if (done) return;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (rect.top < vh * 0.9 && rect.bottom > 0) {
        done = true;
        setShown(true);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      }
    };
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        check();
      });
    };

    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const Tag = as as 'div';

  return (
    <Tag
      ref={ref}
      data-shown={shown ? 'true' : 'false'}
      style={{
        transitionDelay: `${delayMs}ms`,
        clipPath: shown ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)',
        opacity: shown ? 1 : 0,
        transition: 'clip-path 900ms cubic-bezier(.16,1,.3,1), opacity 700ms ease-out',
      }}
      className={`motion-reduce:transition-none ${className}`}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
