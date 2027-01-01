'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/client';
const NAV = [
  ['/dashboard', 'Dashboard'], ['/products', 'Products'], ['/studio', 'AI Studio'],
  ['/content', 'Content Library'], ['/calendar', 'Calendar'], ['/analytics', 'Analytics'],
  ['/automation', 'Automation'], ['/settings', 'Settings'],
] as const;
export function Shell({ title, subtitle, children, actions }: { title: string; subtitle?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  const pathname = usePathname(); const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { api<{ user: { name: string; email: string } }>('/api/auth/me').then(d => setUser(d.user)).catch(() => router.push('/login')); }, [router]);
  async function logout() { await api('/api/auth/logout', { method: 'POST' }); router.push('/'); }
  const nav = <nav className="space-y-1">
    {NAV.map(([href, label]) => <Link key={href} href={href} onClick={() => setOpen(false)}
      className={`block rounded-lg px-3.5 py-2.5 text-sm font-medium ${pathname === href ? 'bg-accent text-white' : 'text-ink/70 hover:bg-accent-soft hover:text-ink'}`}>{label}</Link>)}
  </nav>;
  return <div className="min-h-screen lg:flex">
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-ink/10 bg-white px-5 py-6 sticky top-0 h-screen">
      <Link href="/" className="font-display text-[22px] font-bold">Affiliate<span className="text-accent">Flow</span></Link>
      <p className="mt-1 text-xs text-ink/50">AI affiliate marketing automation</p>
      <div className="mt-8 flex-1">{nav}</div>
      <div className="border-t border-ink/10 pt-4">
        <p className="text-sm font-semibold truncate">{user?.name ?? '…'}</p>
        <p className="text-xs text-ink/50 truncate">{user?.email}</p>
        <button onClick={logout} className="mt-3 text-sm font-semibold text-accent hover:underline">Log out</button>
      </div>
    </aside>
    <div className="flex-1 min-w-0">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/95 backdrop-blur px-5 lg:px-10 py-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <button className="lg:hidden mb-2 text-sm font-semibold text-accent" onClick={() => setOpen(!open)}>{open ? 'Close menu' : 'Menu'}</button>
          <h1 className="font-display text-2xl lg:text-[28px] font-bold leading-tight">{title}</h1>
          {subtitle && <p className="text-sm text-ink/55 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">{actions}</div>
      </header>
      {open && <div className="lg:hidden border-b border-ink/10 bg-white px-5 py-4">{nav}
        <button onClick={logout} className="mt-3 text-sm font-semibold text-accent">Log out ({user?.email})</button></div>}
      <main className="px-5 lg:px-10 py-7 max-w-[1200px]">{children}</main>
    </div>
  </div>;
}
export function Empty({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return <div className="card px-6 py-14 text-center">
    <h3 className="font-display text-xl font-bold">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm text-ink/55">{body}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>;
}
export function Loading({ label = 'Loading…' }: { label?: string }) {
  return <div className="py-16 text-center text-sm text-ink/50">{label}</div>;
}
