export type BadgeTone = 'sky' | 'emerald' | 'amber';

interface StatusBadgeProps {
    label: string;
    tone?: BadgeTone;
}

const TONE_STYLES: Record<BadgeTone, string> = {
// Bright ocean blue for upcoming / scheduled stages
  sky: 'border-sky-400 bg-sky-100 text-sky-950 shadow-2xs',
  // Vibrant sea-green for active / in-progress stages
  emerald: 'border-emerald-500 bg-emerald-100 text-emerald-950 shadow-2xs',
  // Warm gold-amber for finished / historical stages
  amber: 'border-amber-400 bg-amber-100 text-amber-950 shadow-2xs',
};

export default function StatusBadge({
 label,
 tone = 'sky',
}: StatusBadgeProps) {
    return (
        <span className={`inline-flex shrink-0 items-center rounded-full
         border px-2.5 py-0.5 text-xs font-semibold ${TONE_STYLES[tone]}`}
        >
            {label}
        </span>
    );
}
