import type { ReactNode } from 'react';
import { FiX } from 'react-icons/fi';

export interface DetailField {
  label: string;
  value: ReactNode;
  tabular?: boolean;
}

interface DetailModalProps {
  open: boolean;
  titleId: string;
  eyebrow?: string;
  title: string;
  fields: DetailField[];
  footer?: ReactNode;
  onClose: () => void;
}

export default function DetailModal({
  open,
  titleId,
  eyebrow,
  title,
  fields,
  footer,
  onClose,
}: DetailModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-cyan-950/40 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-3xl border border-cyan-900/15 bg-[#f7fcfc] p-6 text-slate-800 shadow-lg sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            {eyebrow && (
              <span className="text-xs font-semibold tracking-wider text-cyan-700 uppercase tabular-nums">
                {eyebrow}
              </span>
            )}
            <h2
              id={titleId}
              className="mt-0.5 font-display text-xl font-semibold text-cyan-950 sm:text-2xl"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-900/15 bg-cyan-50 text-cyan-900 transition hover:bg-cyan-100"
          >
            <FiX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-5 space-y-3 border-t border-cyan-900/10 pt-4 text-sm">
          {fields.map((field) => (
            <div
              key={field.label}
              className={`flex justify-between gap-4 ${
                field.tabular ? 'tabular-nums' : ''
              }`}
            >
              <dt className="text-slate-600">{field.label}</dt>
              <dd className="font-semibold text-cyan-950">{field.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 px-5 py-2 text-xs font-semibold text-stone-50 shadow-xs transition hover:from-cyan-500 hover:to-teal-500"
          >
            Close
          </button>
        </div>

        {footer && (
          <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-cyan-900/10 pt-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
