import React from 'react';

/**
 * Faint contour-line field used behind the dark sections.
 * Pure CSS/SVG: no image request, and it never intercepts pointer events.
 */
export const Contour: React.FC<{ className?: string; opacity?: number }> = ({
  className = '',
  opacity = 0.5,
}) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    style={{ opacity }}
  >
    <svg
      className="h-full w-full"
      viewBox="0 0 1200 800"
      preserveAspectRatio="none"
      fill="none"
      style={{ stroke: 'var(--a-accent-2)' }}
      strokeOpacity="0.14"
      strokeWidth="1"
    >
      <path d="M-40 120C120 60 260 190 420 150s280-130 470-70 300 60 380 20" />
      <path d="M-40 190C130 130 250 250 430 210s290-120 460-60 290 70 380 30" />
      <path d="M-40 260C140 200 250 320 440 280s300-110 450-50 280 80 380 40" />
      <path d="M-40 470C150 400 300 520 470 480s260-140 440-70 280 90 380 40" />
      <path d="M-40 540C160 470 310 590 480 550s250-150 430-80 280 100 380 50" />
      <path d="M-40 610C170 540 320 660 490 620s240-160 420-90 280 110 380 60" />
      <path d="M-40 680C180 610 330 730 500 690s230-170 410-100 280 120 380 70" />
    </svg>
  </div>
);

export default Contour;
