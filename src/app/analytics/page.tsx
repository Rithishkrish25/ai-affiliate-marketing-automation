'use client';
import { useEffect, useState } from 'react';
import { Shell, Loading, KpiCard } from '@/components/shell';
import { api, fmtDate, platformLabel } from '@/lib/client';
type Data = {
  kpis: Record<string, number>; clicksLast14Days: { date: string; clicks: number }[];
  topProducts: { name: string; clicks: number }[]; contentByPlatform: { platform: string; count: number }[];
  devices: { device: string; count: number }[]; upcoming: { id: string; platform: string; scheduledAt: string; product: { name: string } }[];
  recentClicks: { id: string; device: string; referrer: string | null; isBot: boolean; isDuplicate: boolean; createdAt: string; product: { name: string } }[];
  contentByStatus: { status: string; count: number }[];
};
function Bars({ rows, label }: { rows: { label: string; value: number }[]; label: string }) {
  const max = Math.max(1, ...rows.map(r => r.value));
  return <div>{rows.length === 0 ? <p className="text-sm text-ink/55">No data yet.</p> : rows.map(r => <div key={r.label} className="mb-3">
    <div className="flex justify-between gap-3 text-sm"><span className="truncate pr-1 font-medium">{r.label}</span><span className="tnum font-extrabold">{r.value.toLocaleString('en-IN')}</span></div>
    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-accent-soft/70"><div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${Math.max(r.value ? 4 : 0, (r.value / max) * 100)}%` }} role="img" aria-label={`${label} ${r.label}: ${r.value}`} /></div>
  </div>)}</div>;
}
export default function Analytics() {
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => { api<Data>('/api/analytics').then(setD).catch(() => {}); }, []);
  const maxDay = Math.max(1, ...(d?.clicksLast14Days.map(x => x.clicks) ?? [1]));
  return <Shell title="Analytics" subtitle="Clicks exclude bots and 30-second duplicates, so numbers reflect real interest.">
    {!d ? <Loading /> : <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Products" value={d.kpis.products} context="In your catalogue, each with a tracking link" icon="box" />
        <KpiCard label="Content generated" value={d.kpis.contentGenerated} context="AI drafts, approved and published pieces" icon="spark" />
        <KpiCard label="Scheduled posts" value={d.kpis.scheduledPosts} context="Waiting for the scheduler to publish" icon="calendar" />
        <KpiCard label="Total clicks" value={d.kpis.totalClicks} context="Real clicks — bots & duplicates excluded" icon="click" />
      </div>
      <section className="card mt-6 p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="section-title">Clicks — last 14 days</h2>
          <p className="text-sm text-ink/55">Peak <strong className="tnum text-ink">{maxDay}</strong> clicks in a day</p>
        </div>
        <div className="relative mt-6">
          <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[132px] flex-col justify-between" aria-hidden="true">
            {[0, 1, 2, 3].map(i => <div key={i} className="border-t border-dashed border-ink/[.08]" />)}
          </div>
          <div className="relative flex items-end gap-1.5 sm:gap-2.5">
            {d.clicksLast14Days.map((x, i) => <div key={x.date} className="group flex flex-1 flex-col items-center gap-2">
              <span className={`tnum text-xs font-extrabold ${x.clicks === maxDay && x.clicks > 0 ? 'text-accent' : 'text-ink/60'}`}>{x.clicks || ''}</span>
              <div className={`w-full rounded-t-lg transition-all duration-500 group-hover:bg-accent ${x.clicks === maxDay && x.clicks > 0 ? 'bg-accent' : 'bg-accent/40'}`} style={{ height: `${Math.max(4, (x.clicks / maxDay) * 108)}px` }} role="img" title={`${x.date}: ${x.clicks} clicks`} aria-label={`${x.date}: ${x.clicks} clicks`} />
              <span className={`tnum text-[10px] ${i % 2 ? 'hidden sm:block' : ''} text-ink/50`}>{x.date.slice(8)}/{x.date.slice(5, 7)}</span>
            </div>)}
          </div>
        </div>
      </section>
      <div className="mt-6 grid gap-6 lg:grid-cols-3 [&>*]:min-w-0">
        <section className="card p-6"><h2 className="mb-4 font-display text-lg font-bold">Top products by clicks</h2>
          <Bars label="clicks" rows={d.topProducts.map(p => ({ label: p.name, value: p.clicks }))} /></section>
        <section className="card p-6"><h2 className="mb-4 font-display text-lg font-bold">Posts by platform</h2>
          <Bars label="posts" rows={d.contentByPlatform.map(p => ({ label: platformLabel(p.platform), value: p.count }))} />
          <h3 className="mb-3 mt-6 font-bold">Content by status</h3>
          <Bars label="content" rows={d.contentByStatus.map(s => ({ label: platformLabel(s.status), value: s.count }))} /></section>
        <section className="card p-6"><h2 className="mb-4 font-display text-lg font-bold">Clicks by device</h2>
          <Bars label="device" rows={d.devices.map(x => ({ label: platformLabel(x.device), value: x.count }))} />
          <h3 className="mb-3 mt-6 font-bold">Upcoming posts</h3>
          {d.upcoming.length === 0 ? <p className="text-sm text-ink/55">Nothing scheduled.</p>
            : <ul className="space-y-2 text-sm">{d.upcoming.map(s => <li key={s.id} className="flex flex-col gap-0.5"><span className="font-medium leading-snug">{s.product.name}</span><span className="tnum shrink-0 text-ink/55">{platformLabel(s.platform)} · {fmtDate(s.scheduledAt)} IST</span></li>)}</ul>}
        </section>
      </div>
      <section className="card mt-6 p-6"><h2 className="font-display text-lg font-bold">Recent click activity</h2>
        {d.recentClicks.length === 0 ? <p className="mt-3 text-sm text-ink/55">No clicks recorded yet.</p>
          : <ul className="mt-4 space-y-3">{d.recentClicks.map(c => <li key={c.id} className="flex flex-wrap justify-between gap-2 border-b border-ink/5 pb-3 text-sm last:border-0">
            <span><strong>{c.product.name}</strong> <span className="capitalize text-ink/55">· {c.device}</span>
              {c.isBot && <span className="badge ml-2 bg-ink/10 text-ink/60">bot filtered</span>}
              {c.isDuplicate && <span className="badge ml-2 bg-amber-100 text-amber-800">duplicate</span>}
              {c.referrer && <span className="block truncate text-xs text-ink/45">from {c.referrer}</span>}</span>
            <span className="tnum text-ink/55">{fmtDate(c.createdAt)} IST</span></li>)}</ul>}
      </section>
    </>}
  </Shell>;
}
