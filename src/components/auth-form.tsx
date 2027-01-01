'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/client';
import { useToast } from './toast';
import { Icon, Logo } from './icons';
export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter(); const toast = useToast();
  const [form, setForm] = useState({ name: '', email: mode === 'login' ? 'demo@affiliateflow.app' : '', password: mode === 'login' ? 'Demo@12345' : '' });
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try { await api(`/api/auth/${mode}`, { method: 'POST', body: JSON.stringify(form) }); toast(mode === 'login' ? 'Welcome back.' : 'Account created. Welcome to AffiliateFlow.'); router.push('/dashboard'); }
    catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  return <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
    <aside className="relative hidden overflow-hidden bg-accent-mist px-12 py-12 lg:flex lg:flex-col">
      <Link href="/" aria-label="AffiliateFlow home"><Logo /></Link>
      <div className="my-auto max-w-md">
        <p className="eyebrow">One workflow, end to end</p>
        <h2 className="mt-4 font-display text-[40px] font-bold leading-[1.12] tracking-tight">Product link in.<br />Measured clicks out.</h2>
        <ul className="mt-9 space-y-4">
          {[['spark', 'Gemini writes the promotion', 'Captions, hashtags and platform variants in one click.'],
            ['check', 'You approve everything', 'Nothing publishes without a human review.'],
            ['click', 'Every click tracked exactly', 'Affiliate parameters are never modified or reordered.']].map(([icon, t, b]) =>
            <li key={t} className="flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-accent shadow-card"><Icon name={icon as 'spark'} /></span>
              <span><strong className="block">{t}</strong><span className="mt-0.5 block text-sm leading-relaxed text-ink/60">{b}</span></span>
            </li>)}
        </ul>
      </div>
      <p className="text-sm text-ink/50">Next.js · PostgreSQL (Neon) · Prisma · Gemini API</p>
    </aside>
    <div className="flex items-center justify-center px-5 py-12">
    <div className="w-full max-w-md">
      <Link href="/" className="lg:hidden" aria-label="AffiliateFlow home"><Logo /></Link>
      <div className="card mt-6 p-7 sm:p-8">
        <h1 className="font-display text-2xl font-bold">{mode === 'login' ? 'Log in to your workspace' : 'Create your account'}</h1>
        <p className="mt-1.5 text-sm text-ink/55">{mode === 'login' ? 'Demo credentials are pre-filled — just press Log in.' : 'Your products, content and clicks stay private to your account.'}</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === 'register' && <div><label className="label" htmlFor="auth-name">Your name</label>
            <input id="auth-name" autoComplete="name" className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Priya Sharma" /></div>}
          <div><label className="label" htmlFor="auth-email">Email</label>
            <input id="auth-email" autoComplete="email" className="input" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div>
          <div><label className="label" htmlFor="auth-password">Password</label>
            <input id="auth-password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className="input" type="password" required minLength={mode === 'register' ? 8 : 1} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'} /></div>
          {error && <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">{error}</p>}
          <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-ink/55">
          {mode === 'login' ? <>New here? <Link href="/register" className="font-semibold text-accent hover:underline">Create an account</Link></>
            : <>Already registered? <Link href="/login" className="font-semibold text-accent hover:underline">Log in</Link></>}
        </p>
      </div>
      <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-ink/45"><Icon name="shield" className="h-3.5 w-3.5 text-accent" />Your products, content and clicks stay private to your account.</p>
    </div>
    </div>
  </div>;
}
