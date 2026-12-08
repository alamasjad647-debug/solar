import Icon from './Icon';

const POINTS = [
  'Apply online for solar panels, lights and pumps',
  'Track approval and installation in one place',
  'Report a problem and get a technician',
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sun/20 blur-2xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-sun shadow-[0_0_80px_20px_rgba(246,185,43,0.35)]" />

        <div className="relative flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-sun text-brand-900">
            <Icon name="sun" className="h-6 w-6" />
          </span>
          <span className="text-xl font-bold tracking-tight">Gaon Solar</span>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-bold leading-tight text-white">Solar power for every village</h1>
          <p className="mt-4 text-brand-100">
            A simple way for villagers, technicians and the office to manage solar distribution.
          </p>
          <ul className="mt-8 space-y-3">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-sm text-brand-100">
                <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-sun text-brand-900">
                  <Icon name="check" className="h-3 w-3" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-brand-200">Rural Solar Distribution Management System</p>
      </aside>

      <section className="flex items-center justify-center bg-white px-6 py-10 sm:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-sun text-brand-900">
              <Icon name="sun" className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">Gaon Solar</span>
          </div>
          <h1>{title}</h1>
          <p className="mb-6 mt-1 text-sm text-slate-500">{subtitle}</p>
          {children}
          <p className="mt-6 text-sm text-slate-500">{footer}</p>
        </div>
      </section>
    </main>
  );
}
