'use client';
import { useEffect, useState } from 'react';
import { Shell, Loading } from '@/components/shell';
import { api, fmtDate } from '@/lib/client';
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
    <div className="flex justify-between text-sm"><span className="font-medium capitalize truncate pr-3">{r.label}</span><span className="font-bold">{r.value}</span></div>
    <div className="mt-1 h-2.5 rounded-full bg-ink/10"><div className="h-full rounded-full bg-accent" style={{ width: `${(r.value / max) * 100}%` }} aria-label={`${label} ${r.label}: ${r.value}`} /></div>
  </div>)}</div>;
}
export default function Analytics() {
  const [d, setD] = useState<Data | null>(null);
  useEffect(() => { api<Data>('/api/analytics').then(setD).catch(() => {}); }, []);
  const maxDay = Math.max(1, ...(d?.clicksLast14Days.map(x => x.clicks) ?? [1]));
  return <Shell title="Analytics" subtitle="Clicks exclude bots and 30-second duplicates, so numbers reflect real interest.">
    {!d ? <Loading /> : <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[['Products', d.kpis.products], ['Content generated', d.kpis.contentGenerated], ['Scheduled posts', d.kpis.scheduledPosts], ['Total clicks', d.kpis.totalClicks]].map(([l, v]) =>
          <div key={l as string} className="card p-5"><p className="text-[13px] font-semibold text-ink/50">{l}</p><p className="mt-2 font-display text-4xl font-bold">{v}</p></div>)}
      </div>
      <section className="card mt-6 p-6">
        <h2 className="font-display text-lg font-bold">Clicks — last 14 days</h2>
        <div className="mt-6 flex h-44 items-end gap-1.5 sm:gap-2.5">
          {d.clicksLast14Days.map(x => <div key={x.date} className="flex flex-1 flex-col items-center gap-2">
            <span className="text-xs font-bold">{x.clicks || ''}</span>
            <div className="w-full rounded-t-md bg-accent" style={{ height: `${Math.max(3, (x.clicks / maxDay) * 120)}px` }} title={`${x.date}: ${x.clicks} clicks`} />
            <span className="text-[10px] text-ink/50">{x.date.slice(8)}/{x.date.slice(5, 7)}</span>
          </div>)}
        </div>
      </section>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card p-6"><h2 className="mb-4 font-display text-lg font-bold">Top products by clicks</h2>
          <Bars label="clicks" rows={d.topProducts.map(p => ({ label: p.name, value: p.clicks }))} /></section>
        <section className="card p-6"><h2 className="mb-4 font-display text-lg font-bold">Posts by platform</h2>
          <Bars label="posts" rows={d.contentByPlatform.map(p => ({ label: p.platform, value: p.count }))} />
          <h3 className="mb-3 mt-6 font-bold">Content by status</h3>
          <Bars label="content" rows={d.contentByStatus.map(s => ({ label: s.status, value: s.count }))} /></section>
        <section className="card p-6"><h2 className="mb-4 font-display text-lg font-bold">Clicks by device</h2>
          <Bars label="device" rows={d.devices.map(x => ({ label: x.device, value: x.count }))} />
          <h3 className="mb-3 mt-6 font-bold">Upcoming posts</h3>
          {d.upcoming.length === 0 ? <p className="text-sm text-ink/55">Nothing scheduled.</p>
            : <ul className="space-y-2 text-sm">{d.upcoming.map(s => <li key={s.id} className="flex justify-between gap-2"><span className="truncate">{s.product.name}</span><span className="shrink-0 capitalize text-ink/55">{s.platform} · {fmtDate(s.scheduledAt)}</span></li>)}</ul>}
        </section>
      </div>
      <section className="card mt-6 p-6"><h2 className="font-display text-lg font-bold">Recent click activity</h2>
        {d.recentClicks.length === 0 ? <p className="mt-3 text-sm text-ink/55">No clicks recorded yet.</p>
          : <ul className="mt-4 space-y-3">{d.recentClicks.map(c => <li key={c.id} className="flex flex-wrap justify-between gap-2 border-b border-ink/5 pb-3 text-sm last:border-0">
            <span><strong>{c.product.name}</strong> <span className="capitalize text-ink/55">· {c.device}</span>
              {c.isBot && <span className="badge ml-2 bg-ink/10 text-ink/60">bot filtered</span>}
              {c.isDuplicate && <span className="badge ml-2 bg-amber-100 text-amber-800">duplicate</span>}
              {c.referrer && <span className="block truncate text-xs text-ink/45">from {c.referrer}</span>}</span>
            <span className="text-ink/55">{fmtDate(c.createdAt)}</span></li>)}</ul>}
      </section>
    </>}
  </Shell>;
}
