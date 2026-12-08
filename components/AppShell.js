'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from './Icon';
import { MENUS } from './nav';

const ROLE = { villager: 'Villager', admin: 'Administrator', technician: 'Technician' };

export default function AppShell({ user, logout, children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = [{ title: 'Dashboard', href: '/home', icon: 'home' }, ...(MENUS[user.role] || [])];
  const isActive = (href) => pathname === href || (href !== '/home' && pathname.startsWith(`${href}/`));
  const current = items.find((i) => isActive(i.href));

  return (
    <div className="min-h-screen lg:pl-64 print:pl-0">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-900 text-white transition-transform duration-200 print:hidden lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center gap-3 border-b border-white/10 px-5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-sun text-brand-900">
            <Icon name="sun" className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight">Gaon Solar</span>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main">
          {items.map((it) => {
            const active = isActive(it.href);
            return (
              <Link
                key={it.href}
                href={it.href}
                onClick={() => setOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon name={it.icon} className={`h-5 w-5 ${active ? 'text-sun' : ''}`} />
                {it.title}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-sun text-sm font-bold text-brand-900">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="text-xs text-slate-400">{ROLE[user.role]}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full rounded-lg border border-white/15 px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
          >
            Sign out
          </button>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur print:hidden sm:px-6">
          <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <h2 className="text-base font-semibold text-slate-800">{current ? current.title : 'Gaon Solar'}</h2>
        </header>
        {children}
      </div>
    </div>
  );
}
