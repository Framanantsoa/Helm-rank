import type { ReactNode } from 'react';

interface ListPageHeaderProps {
    headingId: string;
    badge: string;
    title: string;
    description?: string;
    countLabel?: string;
    actions?: ReactNode;
}

export default function ListPageHeader({
 headingId,
 badge,
 title,
 description,
 countLabel,
 actions,
}: ListPageHeaderProps) {
    return (
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-700/20 bg-cyan-500/12 px-3 py-1 text-[11px] font-semibold tracking-wider text-cyan-800 uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
                    {badge}
                </div>

                <h1 id={headingId}
                 className="font-display text-2xl font-semibold tracking-tight text-cyan-950 sm:text-3xl lg:text-4xl"
                >
                    {title}
                </h1>

                <p className="max-w-2xl text-sm text-slate-700">{description}</p>
            </div>

            {(countLabel || actions) && (
                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                    {countLabel && (
                        <span className="rounded-xl border border-cyan-900/12 bg-[#f7fcfc]/85 px-3.5 py-2 text-xs font-semibold text-cyan-900 tabular-nums">
                            {countLabel}
                        </span>
                    )}
                    {actions}
                </div>
            )}
        </div>
    );
}
