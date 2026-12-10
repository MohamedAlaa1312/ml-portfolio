import React, { forwardRef } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  helperText?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      options,
      helperText,
      error,
      id,
      className = '',
      required,
      disabled,
      ...props
    },
    ref
  ) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="text-xs font-mono font-medium text-[var(--a-ink-3)] flex items-center gap-1"
          >
            <span>{label}</span>
            {required && <span className="text-[var(--a-accent)]">*</span>}
          </label>
        )}

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            required={required}
            disabled={disabled}
            className={`w-full bg-[var(--a-panel-2)] border text-[var(--a-ink)] text-sm rounded-xl px-4 py-3 appearance-none transition-all duration-150 focus-ring disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
              error
                ? 'border-red-500/50 focus:border-red-500'
                : 'border-[var(--a-line)] hover:border-[var(--a-line-strong)] focus:border-[var(--a-accent)]/50'
            } ${className}`}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[var(--a-panel)] text-[var(--a-ink)]">
                {opt.label}
              </option>
            ))}
          </select>

          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--a-muted)] text-xs">
            ▼
          </div>
        </div>

        {error && <p className="text-xs text-red-400 font-mono mt-0.5">{error}</p>}
        {!error && helperText && (
          <p className="text-xs text-[var(--a-muted-2)] font-mono mt-0.5">{helperText}</p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
