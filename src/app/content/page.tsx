'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Shell, Empty, Loading } from '@/components/shell';
import { api, fmtDate, platformLabel, statusBadge } from '@/lib/client';
import { useToast } from '@/components/toast';
type Item = { id: string; tone: string; source: string; captions: string[]; description: string; hashtags: string[]; variants: Record<string, string>; status: string; isSample: boolean; createdAt: string; trackingUrl: string; product: { name: string; slug: string }; schedules: { id: string; platform: string; channel: string; scheduledAt: string; status: string }[] };
export default function Content() {
  const toast = useToast();
  const [items, setItems] = useState<Item[] | null>(null);
  const [filter, setFilter] = useState('');
  const [scheduling, setScheduling] = useState<string | null>(null);
  const [sched, setSched] = useState({ platform: 'instagram', channel: 'manual', when: '' });
  const load = useCallback(() => { api<{ items: Item[] }>(`/api/content${filter ? `?status=${filter}` : ''}`).then(d => setItems(d.items)).catch(e => toast(e.message, 'error')); }, [filter, toast]);
  useEffect(load, [load]);
  async function act(id: string, fn: () => Promise<unknown>, msg: string) {
    try { await fn(); toast(msg); load(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  async function schedule(item: Item) {
    if (!sched.when) return toast('Pick a date and time.', 'error');
    await act(item.id, () => api('/api/schedules', { method: 'POST', body: JSON.stringify({ contentId: item.id, platform: sched.platform, channel: sched.channel, scheduledAt: new Date(sched.when).toISOString() }) }), 'Scheduled. The scheduler will publish it at that time.');
    setScheduling(null);
  }
  const copy = (t: string) => { navigator.clipboard.writeText(t); toast('Copied — ready to post manually.'); };
  return <Shell title="Content Library" subtitle="Draft → Approved → Scheduled → Published. Human approval is required before scheduling."
    actions={<Link href="/studio" className="btn-primary">Generate new content</Link>}>
    <div className="mb-5 flex flex-wrap gap-2">
      {['', 'draft', 'approved', 'scheduled', 'published', 'failed'].map(s => <button key={s} onClick={() => setFilter(s)}
        className={filter === s ? 'chip-on' : 'chip-off'}>{s || 'All'}</button>)}
    </div>
    {!items ? <Loading /> : items.length === 0
      ? <Empty title="No content here yet" body="Generate AI content for a product in AI Studio; it will appear here as a draft for your approval." action={<Link href="/studio" className="btn-primary">Open AI Studio</Link>} />
      : <div className="space-y-4">{items.map(item => <article key={item.id} className="card-hover border-l-4 border-l-accent/70 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold tracking-tight">{item.product.name}</h3>
          <span className={`badge ${statusBadge(item.status)}`}>{item.status}</span>
          <span className="badge bg-ink/10 text-ink/60 capitalize">{item.tone}</span>
          <span className={`badge ${item.source === 'gemini' ? 'bg-accent text-white' : 'bg-amber-100 text-amber-800'}`}>{item.source === 'gemini' ? 'Gemini' : 'Fallback'}</span>
          {item.isSample && <span className="badge bg-ink/10 text-ink/60">sample</span>}
          <span className="tnum ml-auto text-[13px] text-ink/50">{fmtDate(item.createdAt)} IST</span>
        </div>
        <p className="mt-3.5 text-[15px] leading-relaxed">{item.captions[0]}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink/60">{item.description}</p>
        <p className="mt-2 text-sm text-accent-dark">{item.hashtags.join(' ')}</p>
        {item.schedules[0] && <p className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-accent-mist px-3.5 py-2.5 text-sm text-ink/70">
          <span className="font-semibold text-ink">Latest schedule</span>
          <span className="badge bg-white text-accent-dark ring-1 ring-accent/20">{platformLabel(item.schedules[0].platform)}</span>
          <span>via {platformLabel(item.schedules[0].channel)}</span><span aria-hidden="true">·</span>
          <span className="tnum">{fmtDate(item.schedules[0].scheduledAt)} IST</span>
          <span className={`badge ${statusBadge(item.schedules[0].status)}`}>{item.schedules[0].status}</span></p>}
        <div className="mt-4 flex flex-wrap gap-2">
          {item.status === 'draft' && <button className="btn-primary px-4 py-2" onClick={() => act(item.id, () => api(`/api/content/${item.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'approved' }) }), 'Approved. You can schedule it now.')}>Approve</button>}
          {['approved', 'failed'].includes(item.status) && <button className="btn-primary px-4 py-2" onClick={() => setScheduling(scheduling === item.id ? null : item.id)}>Schedule post</button>}
          <button className="btn-ghost px-4 py-2" onClick={() => copy(item.variants.instagram || item.captions[0])}>Copy Instagram version</button>
          <button className="btn-ghost px-4 py-2" onClick={() => copy(item.variants.whatsapp || item.captions[0])}>Copy WhatsApp version</button>
          <button className="btn-danger px-4 py-2 ml-auto" onClick={() => { if (confirm('Delete this content item?')) act(item.id, () => api(`/api/content/${item.id}`, { method: 'DELETE' }), 'Content deleted.'); }}>Delete</button>
        </div>
        {scheduling === item.id && <div className="mt-4 grid gap-3 rounded-xl bg-paper p-4 sm:grid-cols-4 sm:items-end">
          <div><label className="label">Platform</label><select className="input" value={sched.platform} onChange={e => setSched({ ...sched, platform: e.target.value })}>
            <option value="instagram">Instagram</option><option value="whatsapp">WhatsApp</option><option value="x">X</option><option value="linkedin">LinkedIn</option></select></div>
          <div><label className="label">Publish channel</label><select className="input" value={sched.channel} onChange={e => setSched({ ...sched, channel: e.target.value })}>
            <option value="manual">Manual queue (works now)</option><option value="n8n">n8n webhook</option>
            <option value="instagram_api">Instagram Graph API (needs approval)</option><option value="whatsapp_api">WhatsApp Business API (needs approval)</option></select></div>
          <div><label className="label">Date &amp; time</label><input className="input" type="datetime-local" value={sched.when} onChange={e => setSched({ ...sched, when: e.target.value })} /></div>
          <button className="btn-primary" onClick={() => schedule(item)}>Confirm schedule</button>
          <p className="text-xs text-ink/50 sm:col-span-4">Tip for the demo: pick a time in the past, then press “Run scheduler now” on the Automation page.</p>
        </div>}
      </article>)}</div>}
  </Shell>;
}
