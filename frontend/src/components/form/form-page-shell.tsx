import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';
import { FiArrowLeft } from 'react-icons/fi';
import Button from '@/components/ui/button';

interface FormPageShellProps {
  headingId: string;
  badge: string;
  title: string;
  icon: IconType;
  backTo: string;
  backLabel?: string;
  children: ReactNode;
}

export default function FormPageShell({
  headingId,
  badge,
  title,
  icon: Icon,
  backTo,
  backLabel = 'Back',
  children,
}: FormPageShellProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="min-h-dvh w-full bg-[#eef7f8] px-4 py-6 sm:px-6 lg:px-8"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-900/12 bg-white/95 px-5 py-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-100 text-teal-800">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-cyan-700 uppercase">
                {badge}
              </span>
              <h1
                id={headingId}
                className="font-display text-xl font-bold text-cyan-950 sm:text-2xl"
              >
                {title}
              </h1>
            </div>
          </div>

          <Button
            to={backTo}
            variant="secondary"
            icon={FiArrowLeft}
            label={backLabel}
          />
        </header>

        <div className="rounded-2xl border border-cyan-900/12 bg-white/95 p-5 shadow-sm sm:p-7">
          {children}
        </div>
      </div>
    </section>
  );
}
