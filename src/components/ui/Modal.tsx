'use client';

import React, { useEffect } from 'react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  className = '',
}) => {
  // ESC key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={`relative w-full max-w-lg bg-[var(--a-panel)] border border-[var(--a-line)] rounded-2xl shadow-2xl p-6 z-10 text-[var(--a-ink)] ${className}`}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            {title && (
              <h3 className="text-lg md:text-xl font-bold tracking-tight text-[var(--a-ink)]">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-xs md:text-sm text-[var(--a-muted)] mt-1">
                {description}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="text-[var(--a-muted)] hover:text-[var(--a-ink)] p-1.5 rounded-lg hover:bg-[var(--a-veil)] transition-colors focus-ring cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="mt-2">{children}</div>
      </div>
    </div>
  );
};
