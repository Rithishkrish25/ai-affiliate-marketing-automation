'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Shell, Loading } from '@/components/shell';
import { api, fmtDate, statusBadge } from '@/lib/client';
type Data = { kpis: Record<string, number>; upcoming: { id: string; platform: string; scheduledAt: string; product: { name: string } }[]; runs: { id: string; type: string; status: string; summary: string; startedAt: string }[]; recentClicks: { id: string; device: string; isBot: boolean; isDuplicate: boolean; createdAt: string; product: { name: string } }[] };
export default function Dashboard() {
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => { api<Data>('/api/dashboard').then(setD).catch(() => {}); }, []);
  const kpis = d ? [['Products', d.kpis.products], ['Content generated', d.kpis.contentGenerated], ['Scheduled posts', d.kpis.scheduledPosts], ['Total clicks', d.kpis.totalClicks]] : [];
  return <Shell title="Dashboard" subtitle="Your affiliate automation at a glance."
    actions={<><Link href="/products" className="btn-ghost">Add product</Link><Link href="/studio" className="btn-primary">Generate content</Link></>}>
    {!d ? <Loading /> : <>
      {d.kpis.draftsAwaitingApproval > 0 && <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm">
        <strong>{d.kpis.draftsAwaitingApproval} draft(s) awaiting your approval.</strong> Nothing publishes without your review. <Link href="/content" className="font-semibold text-accent hover:underline">Review now →</Link></div>}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(([label, value]) => <div key={label as string} className="card p-5">
          <p className="text-[13px] font-semibold text-ink/50">{label}</p>
          <p className="mt-2 font-display text-4xl font-bold">{value}</p></div>)}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <div className="flex items-center justify-between"><h2 className="font-display text-lg font-bold">Upcoming posts</h2><Link href="/calendar" className="text-sm font-semibold text-accent hover:underline">Calendar</Link></div>
          {d.upcoming.length === 0 ? <p className="mt-4 text-sm text-ink/55">Nothing scheduled yet. Approve content, then schedule it from the Content Library.</p>
            : <ul className="mt-4 space-y-3">{d.upcoming.map(s => <li key={s.id} className="flex justify-between gap-3 border-b border-ink/5 pb-3 last:border-0">
              <span className="font-medium">{s.product.name}</span>
              <span className="text-sm text-ink/55 capitalize">{s.platform} · {fmtDate(s.scheduledAt)}</span></li>)}</ul>}
        </section>
        <section className="card p-6">
          <div className="flex items-center justify-between"><h2 className="font-display text-lg font-bold">Recent clicks</h2><Link href="/analytics" className="text-sm font-semibold text-accent hover:underline">Analytics</Link></div>
          {d.recentClicks.length === 0 ? <p className="mt-4 text-sm text-ink/55">No clicks yet. Share a product tracking link to see clicks appear here.</p>
            : <ul className="mt-4 space-y-3">{d.recentClicks.map(c => <li key={c.id} className="flex justify-between gap-3 border-b border-ink/5 pb-3 last:border-0">
              <span className="font-medium">{c.product.name}{c.isBot && <span className="badge ml-2 bg-ink/10 text-ink/60">bot filtered</span>}{c.isDuplicate && <span className="badge ml-2 bg-amber-100 text-amber-800">duplicate</span>}</span>
              <span className="text-sm text-ink/55 capitalize">{c.device} · {fmtDate(c.createdAt)}</span></li>)}</ul>}
        </section>
      </div>
      <section className="card mt-6 p-6">
        <div className="flex items-center justify-between"><h2 className="font-display text-lg font-bold">Automation activity</h2><Link href="/automation" className="text-sm font-semibold text-accent hover:underline">Automation</Link></div>
        {d.runs.length === 0 ? <p className="mt-4 text-sm text-ink/55">No automation runs yet. Try “Auto-generate for all active products” in AI Studio.</p>
          : <ul className="mt-4 space-y-3">{d.runs.map(r => <li key={r.id} className="flex flex-wrap items-center gap-3 border-b border-ink/5 pb-3 last:border-0">
            <span className={`badge ${statusBadge(r.status)}`}>{r.status}</span>
            <span className="flex-1 text-sm">{r.summary}</span>
            <span className="text-sm text-ink/50">{fmtDate(r.startedAt)}</span></li>)}</ul>}
      </section>
    </>}
  </Shell>;
}
