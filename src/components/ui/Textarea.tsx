import React, { forwardRef } from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      helperText,
      error,
      id,
      className = '',
      required,
      disabled,
      rows = 4,
      ...props
    },
    ref
  ) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="text-xs font-mono font-medium text-[var(--a-ink-3)] flex items-center gap-1"
          >
            <span>{label}</span>
            {required && <span className="text-[var(--a-accent)]">*</span>}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          required={required}
          disabled={disabled}
          className={`w-full bg-[var(--a-panel-2)] border text-[var(--a-ink)] text-sm rounded-xl px-4 py-3 placeholder:text-[var(--a-muted-2)] transition-all duration-150 focus-ring disabled:opacity-50 disabled:cursor-not-allowed resize-y ${
            error
              ? 'border-red-500/50 focus:border-red-500'
              : 'border-[var(--a-line)] hover:border-[var(--a-line-strong)] focus:border-[var(--a-accent)]/50'
          } ${className}`}
          {...props}
        />

        {error && <p className="text-xs text-red-400 font-mono mt-0.5">{error}</p>}
        {!error && helperText && (
          <p className="text-xs text-[var(--a-muted-2)] font-mono mt-0.5">{helperText}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
