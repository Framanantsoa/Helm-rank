import { useState } from 'react';
import { Link } from 'react-router';
import Navbar, { type NavItem } from '@/components/ui/navbar';
import LanguageSwitcher, { type Locale } from '@/components/ui/language-switcher';

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', to: '/' },
  { label: 'Stages', to: '/stages' },
  { label: 'Crews', to: '/crews' },
  { label: 'Standings', to: '/standings' },
];

export default function Header() {
  const [locale, setLocale] = useState<Locale>('en');

  return (
    <header className="sticky top-0 z-30 w-full shrink-0 border-b border-cyan-900/10 bg-[#eef7f8]/90 backdrop-blur-xl">
      <div className="flex h-16 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-cyan-950 transition hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 font-display text-base font-semibold text-stone-50 shadow-xs">
            HR
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            HelmRank
          </span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          <Navbar items={NAV_ITEMS} />
          <LanguageSwitcher value={locale} onChange={setLocale} />
        </div>
      </div>
    </header>
  );
}
