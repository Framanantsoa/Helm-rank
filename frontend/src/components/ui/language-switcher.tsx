export type Locale = 'en' | 'fr';

interface LanguageOption {
  code: Locale;
  label: string;
}

interface LanguageSwitcherProps {
  value: Locale;
  onChange: (locale: Locale) => void;
  options?: LanguageOption[];
  className?: string;
}

const DEFAULT_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
];

export default function LanguageSwitcher({
  value,
  onChange,
  options = DEFAULT_OPTIONS,
  className = '',
}: LanguageSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={`inline-flex items-center rounded-xl border border-cyan-900/15 bg-cyan-100/60 p-1 ${className}`}
    >
      {options.map((option) => {
        const active = option.code === value;
        return (
          <button
            key={option.code}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.code)}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold tracking-wide transition ${
              active
                ? 'bg-cyan-600 text-stone-50 shadow-xs'
                : 'text-cyan-900 hover:text-cyan-950'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}