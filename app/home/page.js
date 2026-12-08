'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import AppShell from '@/components/AppShell';
import Icon from '@/components/Icon';
import { MENUS } from '@/components/nav';

const SUBTITLE = {
  villager: 'Apply for solar, track your application and report problems.',
  admin: 'Manage applications, stock, installations and see how the project is doing.',
  technician: 'See the installations and repairs assigned to you.',
};

export default function Home() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [totals, setTotals] = useState(null);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.role === 'admin') {
      api.get('/reports/summary').then((res) => setTotals(res.data.totals)).catch(() => {});
    }
  }, [user]);

  if (loading || !user) return <p className="center-msg">Loading...</p>;

  const stats = totals && [
    [`${Number(totals.installedKw.toFixed(2))} kW`, 'Installed capacity'],
    [totals.installedSystems, 'Systems installed'],
    [totals.pendingApplications, 'Pending applications'],
    [totals.unresolvedComplaints, 'Unresolved complaints'],
  ];

  return (
    <AppShell user={user} logout={logout}>
      <main className="content">
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-800 to-brand-600 p-6 text-white sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-sun/90 shadow-[0_0_60px_15px_rgba(246,185,43,0.3)]" />
          <h1 className="relative text-3xl text-white">Namaste, {user.name.split(' ')[0]}</h1>
          <p className="relative mt-2 max-w-xl text-brand-100">{SUBTITLE[user.role]}</p>
        </section>

        {stats && (
          <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map(([value, label]) => (
              <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-2xl font-bold tracking-tight text-slate-900">{value}</p>
                <p className="mt-1 text-sm text-slate-500">{label}</p>
              </div>
            ))}
          </section>
        )}

        <h2 className="mb-3 mt-8">Quick actions</h2>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {(MENUS[user.role] || []).map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-500 hover:shadow-md"
            >
              <span className="grid h-11 w-11 flex-none place-items-center rounded-lg bg-brand-50 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
                <Icon name={m.icon} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-slate-900">{m.title}</span>
                <span className="mt-0.5 block text-sm text-slate-500">{m.text}</span>
              </span>
              <Icon name="arrow" className="mt-1 h-4 w-4 flex-none text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-700" />
            </Link>
          ))}
        </section>
      </main>
    </AppShell>
  );
}
