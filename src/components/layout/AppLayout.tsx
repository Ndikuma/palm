import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Droplets, FileText, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const nav = [
  { to: '/', label: 'Documents', icon: FileText },
  { to: '/settings', label: 'Paramètres', icon: Settings },
];

const titles: Record<string, { title: string; sub: string }> = {
  '/': { title: 'Documents', sub: 'Tickets et registres A4' },
  '/settings': { title: 'Paramètres', sub: 'Société' },
};

export function AppLayout() {
  const location = useLocation();
  const meta = titles[location.pathname] || titles['/'];

  return (
    <div className="min-h-full bg-[var(--bg)] text-[var(--ink)]">
      {/* Mobile header - compact, app-like */}
      <div className="sticky top-0 z-40 bg-[var(--bg)] md:hidden no-print">
        <div className="px-5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#1c1c1a] text-white">
                <Droplets className="h-4 w-4" />
              </div>
              <span className="text-[15px] font-bold tracking-tight text-stone-900">PalmAgri</span>
            </div>
            <span className="rounded-md bg-stone-100 px-2 py-1 text-[10px] font-bold tracking-wide text-stone-600">BIF</span>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-72 border-r border-[var(--line)] bg-white md:block no-print">
        <div className="flex h-full flex-col">
          <div className="px-6 py-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1c1c1a] text-white">
                <Droplets className="h-5 w-5" />
              </div>
              <div>
                <div className="text-lg font-bold tracking-tight">PalmAgri</div>
                <div className="text-xs text-stone-500">Huilerie de palme</div>
              </div>
            </div>
          </div>
          <nav className="flex-1 px-3 py-2">
            <ul className="space-y-1">
              {nav.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors',
                          isActive ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
                        )
                      }
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="border-t border-[var(--line)] px-6 py-5 text-xs text-stone-500">
            <div className="font-medium text-stone-800">BIF · Offline</div>
            <div className="mt-1">Données gardées sur cet appareil.</div>
          </div>
        </div>
      </aside>

      <div className="md:pl-72">
        {/* Desktop header only */}
        <header className="sticky top-0 z-20 hidden border-b border-[var(--line)] bg-[var(--bg)]/90 px-8 py-5 backdrop-blur md:block no-print">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{meta.title}</h1>
              <p className="mt-0.5 text-sm text-stone-500">{meta.sub}</p>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-28 pt-1 md:p-8 md:pb-8">
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-white/96 backdrop-blur md:hidden no-print">
        <div className="mx-auto grid max-w-lg grid-cols-2 pb-[env(safe-area-inset-bottom)]">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn('flex min-h-[64px] flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium', isActive ? 'text-[#c45a2a]' : 'text-stone-400')
                }
              >
                {({ isActive }) => (
                  <>
                    <div className={cn('flex h-8 w-8 items-center justify-center rounded-xl', isActive && 'bg-[#fbf1ec]')}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
