import { FiSearch } from 'react-icons/fi';

interface SearchInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    ariaLabel?: string;
}

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
}: SearchInputProps) {
    return (
        <div className="relative w-full sm:max-w-sm">
            <FiSearch
             className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cyan-700"
             aria-hidden="true"
            />
            <input type="search" value={value}
             onChange={(e) => onChange(e.target.value)}
             placeholder={placeholder}
             aria-label={ariaLabel}
             className="w-full rounded-xl border border-cyan-900/15 bg-white/95 py-2.5 pr-9 pl-10 text-sm text-cyan-950 shadow-2xs transition placeholder:text-slate-400 focus:border-cyan-600 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none"
            />
        </div>
    );
}
