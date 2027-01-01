'use client';
import { useCallback, useEffect, useState } from 'react';
import { Shell, Loading } from '@/components/shell';
import { api, fmtDate, statusBadge } from '@/lib/client';
import { useToast } from '@/components/toast';
type Run = { id: string; type: string; status: string; summary: string; startedAt: string };
type Log = { id: string; channel: string; status: string; message: string; createdAt: string; schedule: { product: { name: string }; platform: string } };
const FLOW = ['Product added', 'Tracking link created', 'AI content generated', 'Human approval', 'Scheduled in calendar', 'Scheduler / n8n publishes', 'Click tracked → exact redirect', 'Analytics updated'];
export default function Automation() {
  const toast = useToast();
  const [runs, setRuns] = useState<Run[] | null>(null);
  const [logs, setLogs] = useState<Log[]>([]);
  const [busy, setBusy] = useState('');
  const load = useCallback(() => { api<{ runs: Run[]; publishLogs: Log[] }>('/api/automation/runs').then(d => { setRuns(d.runs); setLogs(d.publishLogs); }).catch(e => toast(e.message, 'error')); }, [toast]);
  useEffect(load, [load]);
  async function run(path: string, label: string) {
    setBusy(path);
    try {
      const r = await api<Record<string, unknown>>(path, { method: 'POST', body: '{}' });
      if (path.includes('run-scheduler')) toast(`Scheduler finished: ${r.processed} due post(s) processed.`);
      else if (path.includes('link-check')) { const res = r.results as { status: string }[]; toast(`Link check: ${res.filter(x => x.status === 'healthy').length}/${res.length} links healthy.`); }
      else toast(label);
      load();
    } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(''); }
  }
  return <Shell title="Automation" subtitle="The end-to-end workflow, its controls and its audit logs."
    actions={<>
      <button className="btn-ghost" disabled={busy !== ''} onClick={() => run('/api/automation/link-check', 'Link check done.')}>{busy.includes('link') ? 'Checking…' : 'Check link health'}</button>
      <button className="btn-primary" disabled={busy !== ''} onClick={() => run('/api/automation/run-scheduler', 'Scheduler done.')}>{busy.includes('scheduler') ? 'Running…' : 'Run scheduler now'}</button>
    </>}>
    <section className="card p-6">
      <h2 className="font-display text-lg font-bold">End-to-end workflow</h2>
      <div className="mt-5 flex flex-wrap items-center gap-y-3">
        {FLOW.map((s, i) => <span key={s} className="flex items-center">
          <span className="rounded-xl bg-accent-soft px-3.5 py-2.5 text-sm font-semibold text-accent-dark">{i + 1}. {s}</span>
          {i < FLOW.length - 1 && <span className="mx-1.5 font-bold text-accent">→</span>}
        </span>)}
      </div>
      <div className="mt-6 grid gap-4 text-sm leading-relaxed text-ink/65 md:grid-cols-3">
        <p><strong className="text-ink">Scheduler.</strong> A protected cron endpoint (<code>/api/cron/publish</code>) publishes due posts; Vercel Cron calls it daily on the Hobby plan, and “Run scheduler now” runs the identical engine instantly for demos. Jobs are idempotent — overlapping runs cannot double-publish.</p>
        <p><strong className="text-ink">Publishing channels.</strong> Manual queue (works immediately), n8n webhook (your own workflow), and official Instagram/WhatsApp APIs once Meta approves your app and credentials. Failures retry up to 3 times with backoff; every attempt is logged below.</p>
        <p><strong className="text-ink">Approval &amp; safety.</strong> Content must be human-approved before scheduling. Tracking redirects preserve the original affiliate URL byte-for-byte; bot and duplicate clicks are flagged and excluded from KPIs.</p>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <button className="btn-ghost" disabled={busy !== ''} onClick={() => run('/api/ai/auto-generate', 'Auto-generation finished.')}>{busy.includes('auto') ? 'Generating…' : 'Auto-generate content for all active products'}</button>
      </div>
    </section>
    {!runs ? <Loading /> : <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <section className="card p-6"><h2 className="font-display text-lg font-bold">Automation run history</h2>
        {runs.length === 0 ? <p className="mt-3 text-sm text-ink/55">No runs yet.</p>
          : <ul className="mt-4 space-y-3">{runs.map(r => <li key={r.id} className="border-b border-ink/5 pb-3 last:border-0">
            <div className="flex items-center gap-2"><span className={`badge ${statusBadge(r.status)}`}>{r.status}</span>
              <span className="text-sm font-semibold capitalize">{r.type.replace(/_/g, ' ')}</span>
              <span className="ml-auto text-sm text-ink/50">{fmtDate(r.startedAt)}</span></div>
            <p className="mt-1 text-sm text-ink/65">{r.summary}</p></li>)}</ul>}
      </section>
      <section className="card p-6"><h2 className="font-display text-lg font-bold">Publish logs</h2>
        {logs.length === 0 ? <p className="mt-3 text-sm text-ink/55">No publish attempts yet. Schedule approved content, then run the scheduler.</p>
          : <ul className="mt-4 space-y-3">{logs.map(l => <li key={l.id} className="border-b border-ink/5 pb-3 last:border-0">
            <div className="flex items-center gap-2"><span className={`badge ${statusBadge(l.status)}`}>{l.status.replace(/_/g, ' ')}</span>
              <span className="text-sm font-semibold">{l.schedule.product.name}</span>
              <span className="text-sm capitalize text-ink/55">{l.schedule.platform} · {l.channel}</span>
              <span className="ml-auto text-sm text-ink/50">{fmtDate(l.createdAt)}</span></div>
            <p className="mt-1 text-sm text-ink/65">{l.message}</p></li>)}</ul>}
      </section>
    </div>}
  </Shell>;
}
