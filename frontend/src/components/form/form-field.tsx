import type { ReactNode } from 'react';

interface FormFieldProps {
  htmlFor: string;
  label: string;
  required?: boolean;
  error?: string;
  errorId?: string;
  hint?: string;
  counter?: string;
  className?: string;
  children: ReactNode;
}

export default function FormField({
  htmlFor,
  label,
  required = false,
  error,
  errorId,
  hint,
  counter,
  className = '',
  children,
}: FormFieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-xs font-semibold tracking-wide text-cyan-950 uppercase"
      >
        {label} {required && <span className="text-rose-600">*</span>}
      </label>

      {children}

      {(error || hint || counter) && (
        <div className="mt-1 flex items-center justify-between gap-2 text-xs">
          {error ? (
            <p id={errorId} className="font-medium text-rose-700">
              {error}
            </p>
          ) : hint ? (
            <span className="text-slate-500">{hint}</span>
          ) : (
            <span />
          )}

          {counter && (
            <span className="shrink-0 text-slate-400 tabular-nums">
              {counter}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
