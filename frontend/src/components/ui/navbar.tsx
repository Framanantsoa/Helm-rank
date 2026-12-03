import { useState } from 'react';
import type { IconType } from 'react-icons';
import { FiChevronRight, FiMenu, FiX } from 'react-icons/fi';
import { NavLink } from 'react-router';

export interface NavItem {
  label: string;
  to: string;
  icon?: IconType;
}

interface NavbarProps {
  items: NavItem[];
}

export default function Navbar({ items }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav aria-label="Primary navigation" className="flex items-center">
      <ul className="hidden items-center gap-1 md:flex lg:gap-2">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-cyan-600/15 text-cyan-800'
                    : 'text-slate-700 hover:bg-cyan-900/5 hover:text-cyan-950'
                }`
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => setMobileOpen((open) => !open)}
        aria-expanded={mobileOpen}
        aria-controls="mobile-nav-drawer"
        aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-900/15 bg-cyan-50/80 text-cyan-950 transition hover:bg-cyan-100/80 md:hidden"
      >
        {mobileOpen ? (
          <FiX className="h-5 w-5 text-cyan-900" aria-hidden="true" />
        ) : (
          <FiMenu className="h-5 w-5 text-cyan-900" aria-hidden="true" />
        )}
      </button>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="absolute top-full right-0 left-0 z-40 border-b border-cyan-900/15 bg-[#eef7f8]/95 px-4 py-4 backdrop-blur-xl md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const Icon = item.icon;

              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                        isActive
                          ? 'bg-cyan-600/15 text-cyan-800'
                          : 'text-slate-700 hover:bg-cyan-900/5 hover:text-cyan-950'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      {Icon && (
                        <Icon
                          className="h-4 w-4 shrink-0 text-cyan-700"
                          aria-hidden="true"
                        />
                      )}
                      <span>{item.label}</span>
                    </span>
                    <FiChevronRight
                      className="h-4 w-4 shrink-0 text-cyan-700/70"
                      aria-hidden="true"
                    />
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </nav>
  );
}
