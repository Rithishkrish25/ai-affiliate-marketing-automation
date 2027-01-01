'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/client';
import { useToast } from './toast';
export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter(); const toast = useToast();
  const [form, setForm] = useState({ name: '', email: mode === 'login' ? 'demo@affiliateflow.app' : '', password: mode === 'login' ? 'Demo@12345' : '' });
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try { await api(`/api/auth/${mode}`, { method: 'POST', body: JSON.stringify(form) }); toast(mode === 'login' ? 'Welcome back.' : 'Account created. Welcome to AffiliateFlow.'); router.push('/dashboard'); }
    catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  return <div className="flex min-h-screen items-center justify-center px-5 py-12">
    <div className="w-full max-w-md">
      <Link href="/" className="font-display text-2xl font-bold">Affiliate<span className="text-accent">Flow</span></Link>
      <div className="card mt-6 p-7">
        <h1 className="font-display text-2xl font-bold">{mode === 'login' ? 'Log in to your workspace' : 'Create your account'}</h1>
        <p className="mt-1.5 text-sm text-ink/55">{mode === 'login' ? 'Demo credentials are pre-filled — just press Log in.' : 'Your products, content and clicks stay private to your account.'}</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === 'register' && <div><label className="label">Your name</label>
            <input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Priya Sharma" /></div>}
          <div><label className="label">Email</label>
            <input className="input" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div>
          <div><label className="label">Password</label>
            <input className="input" type="password" required minLength={mode === 'register' ? 8 : 1} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'} /></div>
          {error && <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">{error}</p>}
          <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-ink/55">
          {mode === 'login' ? <>New here? <Link href="/register" className="font-semibold text-accent hover:underline">Create an account</Link></>
            : <>Already registered? <Link href="/login" className="font-semibold text-accent hover:underline">Log in</Link></>}
        </p>
      </div>
    </div>
  </div>;
}
