'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/client';
import { Icon, Logo } from './icons';
const NAV = [
  ['/dashboard', 'Dashboard', 'dashboard'], ['/products', 'Products', 'box'], ['/studio', 'AI Studio', 'spark'],
  ['/content', 'Content Library', 'layers'], ['/calendar', 'Calendar', 'calendar'], ['/analytics', 'Analytics', 'chart'],
  ['/automation', 'Automation', 'flow'], ['/settings', 'Settings', 'settings'],
] as const;
export function Shell({ title, subtitle, children, actions }: { title: string; subtitle?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  const pathname = usePathname(); const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { api<{ user: { name: string; email: string } }>('/api/auth/me').then(d => setUser(d.user)).catch(() => router.push('/login')); }, [router]);
  useEffect(() => { setOpen(false); }, [pathname]);
  async function logout() { await api('/api/auth/logout', { method: 'POST' }); router.push('/'); }
  const initials = (user?.name ?? '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const nav = <nav className="space-y-1" aria-label="Main">
    {NAV.map(([href, label, icon]) => {
      const active = pathname === href;
      return <Link key={href} href={href} aria-current={active ? 'page' : undefined}
        className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${active ? 'bg-accent text-white shadow-[0_8px_18px_-8px_rgba(11,107,79,.7)]' : 'text-ink/65 hover:bg-accent-soft/70 hover:text-ink'}`}>
        <Icon name={icon} className={`h-[18px] w-[18px] shrink-0 ${active ? '' : 'text-ink/40 group-hover:text-accent'}`} />{label}
        {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white/80" />}
      </Link>;
    })}
  </nav>;
  const userBlock = <div className="flex items-center gap-3 rounded-2xl bg-accent-mist p-3">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">{initials}</span>
    <div className="min-w-0 flex-1">
      <p className="truncate text-[13px] font-bold leading-tight">{user?.name ?? 'Loading…'}</p>
      <p className="truncate text-[11px] text-ink/50">{user?.email ?? ''}</p>
    </div>
    <button onClick={logout} title="Log out" aria-label="Log out" className="shrink-0 rounded-lg p-2 text-ink/50 transition hover:bg-white hover:text-accent"><Icon name="logout" className="h-[18px] w-[18px]" /></button>
  </div>;
  return <div className="min-h-screen lg:flex">
    <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 flex-col border-r border-ink/[.08] bg-white px-5 py-6 lg:flex">
      <Link href="/" aria-label="AffiliateFlow home"><Logo /></Link>
      <p className="mt-2 pl-[46px] text-xs leading-snug text-ink/50">AI affiliate marketing<br />automation</p>
      <div className="mt-9 flex-1 overflow-y-auto">{nav}</div>
      <div className="mt-6">{userBlock}</div>
    </aside>
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-30 border-b border-ink/[.08] bg-paper/90 backdrop-blur-md">
        <div className="flex items-center gap-3 px-5 py-3 lg:hidden">
          <Link href="/" aria-label="AffiliateFlow home"><Logo size="text-lg" /></Link>
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}
            className="ml-auto flex h-11 w-11 items-center justify-center rounded-xl border border-ink/15 bg-white text-ink transition hover:border-accent/50 hover:text-accent">
            <Icon name={open ? 'x' : 'menu'} />
          </button>
        </div>
        {open && <div className="border-t border-ink/[.08] bg-white px-5 py-4 lg:hidden">{nav}<div className="mt-4">{userBlock}</div></div>}
        <div className="flex flex-col gap-3 px-5 pb-4 pt-1 sm:flex-row sm:items-end sm:justify-between lg:px-10 lg:py-5">
          <div className="min-w-0">
            <h1 className="font-display text-[26px] font-bold leading-tight tracking-tight lg:text-[30px]">{title}</h1>
            {subtitle && <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink/55">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2 [&>*]:flex-1 sm:[&>*]:flex-none">{actions}</div>}
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1180px] px-5 py-6 lg:px-10 lg:py-8 [&>*]:min-w-0">{children}</main>
    </div>
  </div>;
}
export function Empty({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return <div className="card px-6 py-14 text-center">
    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent"><Icon name="spark" className="h-7 w-7" /></span>
    <h3 className="mt-4 font-display text-xl font-bold">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/55">{body}</p>
    {action && <div className="mt-6 flex justify-center">{action}</div>}
  </div>;
}
export function Loading({ label = 'Loading your workspace…' }: { label?: string }) {
  return <div aria-busy="true" aria-label={label}>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map(i => <div key={i} className="card p-5"><div className="skeleton h-3 w-20" /><div className="skeleton mt-4 h-9 w-14" /><div className="skeleton mt-3 h-3 w-28" /></div>)}</div>
    <div className="mt-6 grid gap-6 lg:grid-cols-2"><div className="card p-6"><div className="skeleton h-4 w-32" /><div className="skeleton mt-5 h-24 w-full" /></div><div className="card p-6"><div className="skeleton h-4 w-32" /><div className="skeleton mt-5 h-24 w-full" /></div></div>
    <p className="sr-only">{label}</p>
  </div>;
}
export function KpiCard({ label, value, context, icon }: { label: string; value: number; context: string; icon: 'box' | 'spark' | 'calendar' | 'click' }) {
  return <div className="card-hover p-5">
    <div className="flex items-start justify-between gap-2">
      <p className="text-[13px] font-semibold text-ink/50">{label}</p>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent"><Icon name={icon} className="h-4 w-4" /></span>
    </div>
    <p className="tnum mt-1 text-[34px] font-extrabold leading-none tracking-tight">{value.toLocaleString('en-IN')}</p>
    <p className="mt-2 text-xs leading-snug text-ink/50">{context}</p>
  </div>;
}
