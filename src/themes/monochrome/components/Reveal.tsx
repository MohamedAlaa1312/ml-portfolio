'use client';

import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  as?: 'div' | 'li' | 'section';
}

/**
 * Scroll-reveal wrapper for the monochrome theme: content is uncovered by a
 * clip-path wipe from the baseline, with no vertical float, so the motion reads
 * as a mechanical reveal rather than the dark-red theme's fade-and-lift.
 * Content is visible by default and only animates once observed.
 */
export const Reveal: React.FC<RevealProps> = ({ children, className = '', delayMs = 0, as = 'div' }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const Tag = as as 'div';

  return (
    <Tag
      ref={ref}
      style={{
        transitionDelay: `${delayMs}ms`,
        // A hard wipe up from the baseline instead of a float: content is
        // uncovered, not lifted.
        clipPath: shown ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)',
      }}
      className={`transition-[clip-path,opacity] duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none ${
        shown ? 'opacity-100' : 'opacity-0'
      } ${className}`}
      data-shown={shown ? 'true' : 'false'}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
