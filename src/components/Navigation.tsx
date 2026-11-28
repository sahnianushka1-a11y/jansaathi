import { Home, Compass, ListChecks, User, Mic } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useApp } from '../AppContext';
import type { Screen } from '../types';

const NAV_ITEMS: { screen: Screen; label: string; icon: LucideIcon }[] = [
  { screen: 'home', label: 'Home', icon: Home },
  { screen: 'discover', label: 'Discover', icon: Compass },
  { screen: 'checklist', label: 'My checklist', icon: ListChecks },
  { screen: 'profile', label: 'My profile', icon: User },
];

function Logo({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2.5 text-left" aria-label="JANSAATHI home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-700 text-white shadow-sm">
        <Mic className="h-4.5 w-4.5" strokeWidth={2.2} />
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-extrabold tracking-tight text-forest-900">JANSAATHI</span>
        <span className="hidden text-[11px] font-medium text-ink-400 sm:block">Your civic navigator</span>
      </span>
    </button>
  );
}

export function Header() {
  const { screen, navigate } = useApp();
  return (
    <header className="sticky top-0 z-40 border-b border-parchment-200/80 bg-parchment-50/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo onClick={() => navigate('home')} />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_ITEMS.map(({ screen: s, label, icon: Icon }) => {
            const active = screen === s;
            return (
              <button
                key={s}
                onClick={() => navigate(s)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-200 ${
                  active
                    ? 'bg-forest-700 text-white shadow-sm'
                    : 'text-ink-700 hover:bg-forest-50 hover:text-forest-800'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </nav>
        <button
          onClick={() => navigate('assistant')}
          className="hidden md:inline-flex items-center gap-2 rounded-full bg-saffron-400 px-4 py-2 text-sm font-bold text-forest-950 shadow-sm transition-all hover:bg-saffron-300 hover:shadow-md active:scale-95"
        >
          <Mic className="h-4 w-4" />
          Talk to JANSAATHI
        </button>
      </div>
    </header>
  );
}

export function BottomNav() {
  const { screen, navigate } = useApp();
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-parchment-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      aria-label="Main navigation"
    >
      <div className="mx-auto grid max-w-md grid-cols-4">
        {NAV_ITEMS.map(({ screen: s, label, icon: Icon }) => {
          const active = screen === s;
          return (
            <button
              key={s}
              onClick={() => navigate(s)}
              className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition-colors ${
                active ? 'text-forest-800' : 'text-ink-400'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <span
                className={`flex h-8 w-12 items-center justify-center rounded-full transition-colors ${
                  active ? 'bg-forest-100' : ''
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 2} />
              </span>
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
