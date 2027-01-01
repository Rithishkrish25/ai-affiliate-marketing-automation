'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Shell, Loading } from '@/components/shell';
import { api, fmtDate, platformLabel, statusBadge } from '@/lib/client';
import { useToast } from '@/components/toast';
type Sched = { id: string; platform: string; channel: string; scheduledAt: string; status: string; attempts: number; lastError: string | null; product: { name: string }; publishLogs: { id: string; status: string; message: string; createdAt: string }[] };
export default function Calendar() {
  const toast = useToast();
  const [items, setItems] = useState<Sched[] | null>(null);
  const [cursor, setCursor] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [rescheduling, setRescheduling] = useState<string | null>(null);
  const [newWhen, setNewWhen] = useState('');
  const load = useCallback(() => { api<{ schedules: Sched[] }>('/api/schedules').then(d => setItems(d.schedules)).catch(e => toast(e.message, 'error')); }, [toast]);
  useEffect(load, [load]);
  const cells = useMemo(() => {
    const first = new Date(cursor); const startDay = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const arr: (Date | null)[] = [...Array(startDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(cursor.getFullYear(), cursor.getMonth(), i + 1))];
    while (arr.length % 7) arr.push(null);
    return arr;
  }, [cursor]);
  const onDay = (d: Date) => (items ?? []).filter(s => { const t = new Date(s.scheduledAt); return t.getFullYear() === d.getFullYear() && t.getMonth() === d.getMonth() && t.getDate() === d.getDate(); });
  async function act(fn: () => Promise<unknown>, msg: string) { try { await fn(); toast(msg); load(); } catch (e) { toast((e as Error).message, 'error'); } }
  const upcoming = (items ?? []).filter(s => s.status === 'scheduled');
  return <Shell title="Content Calendar" subtitle="Scheduled posts by month, with reschedule and cancel controls."
    actions={<Link href="/content" className="btn-primary">Schedule approved content</Link>}>
    {!items ? <Loading /> : <>
      <section className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{cursor.toLocaleString('en-IN', { month: 'long', year: 'numeric' })}</h2>
          <div className="flex gap-2">
            <button className="btn-ghost px-3 py-2" aria-label="Previous month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}>← <span className="hidden sm:inline">Prev</span></button>
            <button className="btn-ghost px-3 py-2" onClick={() => { const d = new Date(); setCursor(new Date(d.getFullYear(), d.getMonth(), 1)); }}>Today</button>
            <button className="btn-ghost px-3 py-2" aria-label="Next month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}><span className="hidden sm:inline">Next</span> →</button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-ink/10 bg-ink/10 text-sm">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <div key={d} className="bg-paper px-2 py-2 text-center text-xs font-bold uppercase tracking-wider text-ink/50">{d}</div>)}
          {cells.map((d, i) => { const isToday = d && d.toDateString() === new Date().toDateString(); const weekend = i % 7 >= 5;
            return <div key={i} className={`min-h-[64px] p-1.5 sm:min-h-[92px] sm:p-2 ${isToday ? 'bg-accent-soft/70' : weekend ? 'bg-paper/80' : 'bg-white'}`}>
            {d && <><p className={`tnum inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${isToday ? 'bg-accent text-white' : 'text-ink/60'}`}>{d.getDate()}</p>
              {onDay(d).map(s => <p key={s.id} title={`${s.product.name} · ${platformLabel(s.platform)} · ${s.status} · ${fmtDate(s.scheduledAt)} IST`} className={`mt-1 truncate rounded-md px-1.5 py-1 text-[11px] font-semibold ${statusBadge(s.status)}`}>{platformLabel(s.platform)}: {s.product.name}</p>)}</>}
          </div>; })}
        </div>
      </section>
      <section className="card mt-6 p-6">
        <h2 className="font-display text-lg font-bold">Upcoming &amp; recent schedules</h2>
        {items.length === 0 ? <p className="mt-3 text-sm text-ink/55">No schedules yet. Approve content in the Content Library, then schedule it.</p>
          : <ul className="mt-4 space-y-4">{[...upcoming, ...items.filter(s => s.status !== 'scheduled')].slice(0, 20).map(s => <li key={s.id} className="border-b border-ink/5 pb-4 last:border-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold">{s.product.name}</span>
              <span className={`badge ${statusBadge(s.status)}`}>{s.status}</span>
              <span className="badge bg-accent-mist text-accent-dark ring-1 ring-accent/20">{platformLabel(s.platform)} · {platformLabel(s.channel)}</span>
              <span className="tnum text-sm text-ink/55">{fmtDate(s.scheduledAt)} IST{s.attempts ? ` · ${s.attempts} attempt(s)` : ''}</span>
              {s.status === 'scheduled' && <span className="ml-auto flex gap-2">
                <button className="text-sm font-semibold text-accent hover:underline" onClick={() => { setRescheduling(rescheduling === s.id ? null : s.id); setNewWhen(''); }}>Reschedule</button>
                <button className="text-sm font-semibold text-red-700 hover:underline" onClick={() => act(() => api(`/api/schedules/${s.id}`, { method: 'PATCH', body: JSON.stringify({ action: 'cancel' }) }), 'Schedule cancelled; content returned to Approved.')}>Cancel</button>
              </span>}
            </div>
            {rescheduling === s.id && <div className="mt-3 flex flex-wrap items-end gap-2.5 rounded-2xl bg-accent-mist p-3.5">
              <div><label className="label" htmlFor={`resched-${s.id}`}>New date &amp; time (IST)</label>
                <input id={`resched-${s.id}`} className="input" type="datetime-local" value={newWhen} onChange={e => setNewWhen(e.target.value)} /></div>
              <button className="btn-primary px-4 py-2" onClick={() => { if (!newWhen) return toast('Pick a date and time.', 'error'); act(() => api(`/api/schedules/${s.id}`, { method: 'PATCH', body: JSON.stringify({ scheduledAt: new Date(newWhen).toISOString() }) }), 'Rescheduled.'); setRescheduling(null); }}>Confirm</button>
              <button className="btn-ghost px-4 py-2" onClick={() => setRescheduling(null)}>Keep original</button>
            </div>}
            {s.lastError && <p className="mt-1.5 text-sm text-red-700">{s.lastError}</p>}
            {s.publishLogs[0] && <p className="mt-1.5 text-sm text-ink/55">Last publish log: {s.publishLogs[0].message}</p>}
          </li>)}</ul>}
      </section>
    </>}
  </Shell>;
}
