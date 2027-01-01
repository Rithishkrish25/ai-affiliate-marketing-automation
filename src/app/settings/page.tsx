'use client';
import { useEffect, useState } from 'react';
import { Shell, Loading } from '@/components/shell';
import { api, platformLabel } from '@/lib/client';
import { useToast } from '@/components/toast';
type Settings = { n8nWebhookUrl: string | null; defaultTone: string; defaultPlatforms: string[]; autoGenerateOnProduct: boolean };
type Integrations = { geminiConfigured: boolean; instagramApiConfigured: boolean; whatsappApiConfigured: boolean; database: string };
export default function SettingsPage() {
  const toast = useToast();
  const [s, setS] = useState<Settings | null>(null);
  const [ints, setInts] = useState<Integrations | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api<{ settings: Settings; integrations: Integrations }>('/api/settings').then(d => { setS(d.settings); setInts(d.integrations); }).catch(e => toast(e.message, 'error')); }, [toast]);
  async function save() {
    if (!s) return; setBusy(true);
    try { const r = await api<{ settings: Settings }>('/api/settings', { method: 'PATCH', body: JSON.stringify(s) }); setS(r.settings); toast('Settings saved.'); }
    catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(false); }
  }
  const togglePlatform = (p: string) => s && setS({ ...s, defaultPlatforms: s.defaultPlatforms.includes(p) ? s.defaultPlatforms.filter(x => x !== p) : [...s.defaultPlatforms, p] });
  return <Shell title="Settings" subtitle="Automation preferences and integration status. Secrets live in environment variables, never in the database.">
    {!s ? <Loading /> : <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
      <section className="card space-y-5 p-6">
        <h2 className="font-display text-lg font-bold">Automation preferences</h2>
        <div><label className="label">n8n webhook URL</label>
          <input className="input" value={s.n8nWebhookUrl ?? ''} onChange={e => setS({ ...s, n8nWebhookUrl: e.target.value || null })} placeholder="https://your-n8n.example.com/webhook/affiliateflow" />
          <p className="mt-1.5 text-xs text-ink/50">When a post uses the n8n channel, the scheduler POSTs the full content package here. HTTP 2xx counts as published. Ready-made importable workflow: <a className="font-semibold text-accent underline" href="https://github.com/Rithishkrish25/ai-affiliate-marketing-automation/tree/main/docs/n8n" target="_blank" rel="noreferrer">docs/n8n on GitHub</a>.</p></div>
        <div><label className="label">Default AI tone</label>
          <select className="input" value={s.defaultTone} onChange={e => setS({ ...s, defaultTone: e.target.value })}>
            <option value="friendly">Friendly</option><option value="premium">Premium</option><option value="urgent">Urgent / offer</option><option value="informative">Informative</option></select></div>
        <div><span className="label">Default platforms</span>
          <div className="flex flex-wrap gap-2">{['instagram', 'whatsapp', 'x', 'linkedin'].map(p =>
            <button key={p} onClick={() => togglePlatform(p)} aria-pressed={s.defaultPlatforms.includes(p)} className={s.defaultPlatforms.includes(p) ? 'chip-on' : 'chip-off'}>{platformLabel(p)}</button>)}</div></div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#0B6B4F]" checked={s.autoGenerateOnProduct} onChange={e => setS({ ...s, autoGenerateOnProduct: e.target.checked })} />
          <span><strong>Auto-generate content when a new product is added</strong><br /><span className="text-ink/55">Creates a draft for your approval immediately after product creation.</span></span>
        </label>
        <button className="btn-primary" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save settings'}</button>
      </section>
      <section className="card p-6">
        <h2 className="font-display text-lg font-bold">Integrations &amp; API permissions</h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed [&>li]:rounded-2xl [&>li]:border [&>li]:border-ink/[.07] [&>li]:bg-paper/60 [&>li]:items-start [&>li]:p-4">
          <li className="flex gap-3"><span className={`badge shrink-0 ${ints?.geminiConfigured ? 'bg-accent text-white' : 'bg-amber-100 text-amber-800'}`}>{ints?.geminiConfigured ? 'connected' : 'fallback'}</span>
            <span><strong>Gemini API</strong> — {ints?.geminiConfigured ? 'key configured; AI Studio generates with Gemini.' : 'no GEMINI_API_KEY configured, so the smart template fallback generates content. Add the key in Vercel env vars to enable Gemini.'}</span></li>
          <li className="flex gap-3"><span className={`badge shrink-0 ${ints?.instagramApiConfigured ? 'bg-accent text-white' : 'bg-ink/10 text-ink/60'}`}>{ints?.instagramApiConfigured ? 'connected' : 'not configured'}</span>
            <span><strong>Instagram Graph API</strong> — requires a Business/Creator account linked to a Facebook Page and Meta-approved app permissions (instagram_content_publish). Until approved, use the manual queue or n8n. We never use unofficial automation.</span></li>
          <li className="flex gap-3"><span className={`badge shrink-0 ${ints?.whatsappApiConfigured ? 'bg-accent text-white' : 'bg-ink/10 text-ink/60'}`}>{ints?.whatsappApiConfigured ? 'connected' : 'not configured'}</span>
            <span><strong>WhatsApp Business Platform</strong> — requires approved message templates, opted-in recipients and respect for the 24-hour customer-service window. Until configured, use the manual queue or n8n.</span></li>
          <li className="flex gap-3"><span className="badge shrink-0 bg-accent-soft text-accent-dark">active</span>
            <span><strong>Database</strong> — {ints?.database}. Production target is PostgreSQL on Neon via <code>DATABASE_URL</code>.</span></li>
          <li className="flex gap-3"><span className="badge shrink-0 bg-accent-soft text-accent-dark">active</span>
            <span><strong>Scheduler</strong> — protected cron endpoint plus the manual “Run scheduler now” control on the Automation page.</span></li>
        </ul>
      </section>
    </div>}
  </Shell>;
}
