import { NavLink, Outlet } from 'react-router';

function navLinkClass({ isActive }: { isActive: boolean }) {
  const base = 'rounded-md px-3 py-2 text-sm font-medium transition-colors';
  return isActive
    ? `${base} bg-emerald-50 text-emerald-700`
    : `${base} text-slate-600 hover:bg-slate-100 hover:text-slate-900`;
}

export function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <NavLink to="/" className="text-xl font-bold tracking-tight text-emerald-600">
            xpend
          </NavLink>

          <nav className="flex gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
