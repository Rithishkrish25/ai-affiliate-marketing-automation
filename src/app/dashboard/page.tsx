'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Shell, Loading, KpiCard } from '@/components/shell';
import { Icon } from '@/components/icons';
import { api, fmtDate, platformLabel, statusBadge } from '@/lib/client';
type Data = { kpis: Record<string, number>; upcoming: { id: string; platform: string; scheduledAt: string; status?: string; product: { name: string } }[]; runs: { id: string; type: string; status: string; summary: string; startedAt: string }[]; recentClicks: { id: string; device: string; isBot: boolean; isDuplicate: boolean; createdAt: string; product: { name: string } }[] };
export default function Dashboard() {
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => { api<Data>('/api/dashboard').then(setD).catch(() => {}); }, []);
  return <Shell title="Dashboard" subtitle="Your affiliate automation at a glance."
    actions={<><Link href="/products" className="btn-ghost">Add product</Link><Link href="/studio" className="btn-primary">Generate content</Link></>}>
    {!d ? <Loading /> : <>
      {d.kpis.draftsAwaitingApproval > 0 && <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700"><Icon name="check" className="h-[18px] w-[18px]" /></span>
        <p className="min-w-[220px] flex-1"><strong>{d.kpis.draftsAwaitingApproval} draft{d.kpis.draftsAwaitingApproval === 1 ? '' : 's'} awaiting your approval.</strong> <span className="text-ink/60">Nothing publishes without your review.</span></p>
        <Link href="/content" className="btn-primary px-4 py-2">Review now</Link></div>}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Products" value={d.kpis.products} context="In your catalogue, each with a tracking link" icon="box" />
        <KpiCard label="Content generated" value={d.kpis.contentGenerated} context="AI drafts, approved and published pieces" icon="spark" />
        <KpiCard label="Scheduled posts" value={d.kpis.scheduledPosts} context="Waiting for the scheduler to publish" icon="calendar" />
        <KpiCard label="Total clicks" value={d.kpis.totalClicks} context="Real clicks — bots & duplicates excluded" icon="click" />
      </div>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <section className="card p-6">
          <div className="flex items-center justify-between"><h2 className="section-title">Upcoming posts</h2><Link href="/calendar" className="link-accent">Calendar</Link></div>
          {d.upcoming.length === 0
            ? <div className="mt-5 rounded-2xl bg-accent-mist px-5 py-6 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-accent"><Icon name="calendar" /></span>
                <p className="mt-3 font-semibold">Nothing scheduled yet</p>
                <p className="mx-auto mt-1 max-w-xs text-sm leading-relaxed text-ink/55">Approve a piece of content, then schedule it from the Content Library.</p>
                <Link href="/content" className="btn-primary mt-4 px-4 py-2">Open Content Library</Link></div>
            : <ul className="mt-2 divide-y divide-ink/[.06]">{d.upcoming.map(s => <li key={s.id} className="flex items-center gap-3 py-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft font-display text-base font-bold text-accent-dark">{s.product.name.charAt(0)}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug">{s.product.name}</p>
                <p className="mt-0.5 text-[13px] text-ink/55">{fmtDate(s.scheduledAt)} IST</p>
              </div>
              <span className="badge shrink-0 bg-accent-mist text-accent-dark ring-1 ring-accent/20">{platformLabel(s.platform)}</span>
              <span className={`badge hidden shrink-0 sm:inline-flex ${statusBadge(s.status ?? 'scheduled')}`}>{s.status ?? 'scheduled'}</span>
            </li>)}</ul>}
        </section>
        <section className="card p-6">
          <div className="flex items-center justify-between"><h2 className="section-title">Recent clicks</h2><Link href="/analytics" className="link-accent">Analytics</Link></div>
          {d.recentClicks.length === 0 ? <p className="mt-4 rounded-2xl bg-accent-mist px-5 py-6 text-center text-sm text-ink/60">No clicks yet. Share a product tracking link to see clicks appear here.</p>
            : <ul className="mt-2 divide-y divide-ink/[.06]">{d.recentClicks.map(c => <li key={c.id} className="flex items-center gap-3 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-mist text-accent"><Icon name={c.device === 'mobile' ? 'phone' : 'monitor'} className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium leading-snug">{c.product.name}</p>
                <p className="mt-0.5 text-[13px] capitalize text-ink/55">{c.device} · {fmtDate(c.createdAt)} IST</p>
              </div>
              {c.isBot && <span className="badge shrink-0 bg-ink/10 text-ink/60">bot filtered</span>}
              {c.isDuplicate && <span className="badge shrink-0 bg-amber-100 text-amber-800">duplicate</span>}
            </li>)}</ul>}
        </section>
      </div>
      <section className="card mt-6 p-6">
        <div className="flex items-center justify-between"><h2 className="section-title">Automation activity</h2><Link href="/automation" className="link-accent">Automation</Link></div>
        {d.runs.length === 0 ? <p className="mt-4 text-sm text-ink/55">No automation runs yet. Try “Auto-generate for all active products” in AI Studio.</p>
          : <ul className="mt-2 divide-y divide-ink/[.06]">{d.runs.map(r => <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-3.5">
            <span className={`badge ${statusBadge(r.status)}`}>{r.status}</span>
            <span className="min-w-[200px] flex-1 text-sm leading-relaxed">{r.summary}</span>
            <span className="tnum text-[13px] text-ink/50">{fmtDate(r.startedAt)} IST</span></li>)}</ul>}
      </section>
    </>}
  </Shell>;
}
