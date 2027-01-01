'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Shell, Empty, Loading } from '@/components/shell';
import { api, platformLabel } from '@/lib/client';
import { Icon } from '@/components/icons';
import { useToast } from '@/components/toast';
type Product = { id: string; name: string; status: string };
type Generated = { captions: string[]; description: string; hashtags: string[]; variants: Record<string, string>; source: string };
const TONES = [['friendly', 'Friendly'], ['premium', 'Premium'], ['urgent', 'Urgent / offer'], ['informative', 'Informative']] as const;
const PLATFORMS = ['instagram', 'whatsapp', 'x', 'linkedin'] as const;
function Studio() {
  const toast = useToast(); const params = useSearchParams();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [productId, setProductId] = useState(params.get('product') || '');
  const [tone, setTone] = useState('friendly');
  const [gen, setGen] = useState<Generated | null>(null);
  const [contentId, setContentId] = useState<string | null>(null);
  const [busy, setBusy] = useState(''); const [platform, setPlatform] = useState<string>('instagram');
  useEffect(() => { api<{ products: Product[] }>('/api/products').then(d => { setProducts(d.products); if (!productId && d.products[0]) setProductId(d.products[0].id); }).catch(() => setProducts([])); }, []); // eslint-disable-line
  async function generate() {
    if (!productId) return toast('Add a product first.', 'error');
    setBusy('generate');
    try {
      const r = await api<{ generated: Generated; content: { id: string } }>('/api/ai/generate', { method: 'POST', body: JSON.stringify({ productId, tone }) });
      setGen(r.generated); setContentId(r.content.id);
      toast(r.generated.source === 'gemini' ? 'Content generated with Gemini and saved as draft.' : 'Content generated (template fallback) and saved as draft.');
    } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(''); }
  }
  async function autoAll() {
    setBusy('auto');
    try { const r = await api<{ run: { summary: string } }>('/api/ai/auto-generate', { method: 'POST', body: '{}' }); toast(r.run.summary); }
    catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(''); }
  }
  async function approve() {
    if (!contentId || !gen) return;
    try {
      await api(`/api/content/${contentId}`, { method: 'PATCH', body: JSON.stringify({ captions: gen.captions, description: gen.description, hashtags: gen.hashtags, variants: gen.variants, status: 'approved' }) });
      toast('Approved. Schedule it from the Content Library or Calendar.');
    } catch (e) { toast((e as Error).message, 'error'); }
  }
  const copy = (t: string) => { navigator.clipboard.writeText(t); toast('Copied to clipboard.'); };
  return <Shell title="AI Studio" subtitle="Generate captions, descriptions, hashtags and platform variants. Review and approve before anything is scheduled."
    actions={<button className="btn-ghost" disabled={busy === 'auto'} onClick={autoAll}>{busy === 'auto' ? 'Generating…' : 'Auto-generate for all active products'}</button>}>
    {!products ? <Loading /> : products.length === 0
      ? <Empty title="Add a product first" body="AI content is generated per product, with its tracking link built in." action={<Link href="/products" className="btn-primary">Go to Products</Link>} />
      : <>
        <div className="card p-6">
          <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
            <div><label className="label" htmlFor="studio-product">Product</label>
              <select id="studio-product" className="input py-3 text-[15px] font-medium" value={productId} onChange={e => setProductId(e.target.value)}>
                {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.status})</option>)}
              </select></div>
            <button className="btn-primary px-7 py-3.5 text-base" disabled={busy === 'generate'} onClick={generate}>
              <Icon name="spark" className="h-[18px] w-[18px]" />{busy === 'generate' ? 'Generating with Gemini…' : gen ? 'Regenerate' : 'Generate content'}</button>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[13px] font-semibold text-ink/60">Tone</span>
            {TONES.map(([v, l]) => <button key={v} onClick={() => setTone(v)} aria-pressed={tone === v} className={tone === v ? 'chip-on' : 'chip-off'}>{l}</button>)}
          </div>
        </div>
        {!gen && <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[['3 caption variations', 'Pick the strongest angle — A/B test them across posts.'],
            ['Description + hashtags', 'Ready to paste, with the tracking link built in.'],
            ['4 platform variants', 'Instagram, WhatsApp, X and LinkedIn, each in its own voice.']].map(([t, b]) =>
            <div key={t} className="rounded-2xl border border-dashed border-accent/30 bg-accent-mist/60 p-5">
              <p className="font-bold tracking-tight">{t}</p><p className="mt-1.5 text-sm leading-relaxed text-ink/60">{b}</p></div>)}
          <p className="text-sm text-ink/55 sm:col-span-3">Pick a product and tone, then generate. If the Gemini API key is not configured, a smart template fallback produces the content instead — the source is always labelled.</p>
        </div>}
        {gen && <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className={`badge ${gen.source === 'gemini' ? 'bg-accent text-white' : 'bg-amber-100 text-amber-800'}`}>{gen.source === 'gemini' ? 'Generated by Gemini API' : 'Template fallback (Gemini key not configured)'}</span>
            <span className="badge bg-ink/10 text-ink/60">Draft — saved to Content Library</span>
            <button className="btn-primary ml-auto" onClick={approve}>Approve content</button>
            <Link href="/content" className="btn-ghost">Open Content Library</Link>
          </div>
          <section className="card p-6"><h2 className="font-display text-lg font-bold">Caption variations</h2>
            <div className="mt-4 grid gap-4 lg:grid-cols-3">{gen.captions.map((c, i) => <div key={i} className="rounded-2xl border border-ink/[.08] bg-paper/60 p-4 transition hover:border-accent/30">
              <p className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-ink/45">Variation {i + 1}<span className="tnum normal-case tracking-normal">{c.length} chars</span></p>
              <textarea className="input mt-2 border-0 bg-paper" rows={5} value={c} onChange={e => setGen({ ...gen, captions: gen.captions.map((x, j) => j === i ? e.target.value : x) })} />
              <button className="mt-2 text-sm font-semibold text-accent hover:underline" onClick={() => copy(c)}>Copy caption</button></div>)}</div>
          </section>
          <section className="card p-6"><h2 className="font-display text-lg font-bold">Description</h2>
            <textarea className="input mt-3" rows={4} value={gen.description} onChange={e => setGen({ ...gen, description: e.target.value })} />
            <h3 className="mt-5 font-bold">Hashtags ({gen.hashtags.length})</h3>
            <p className="mt-2 leading-relaxed text-accent-dark">{gen.hashtags.join(' ')}</p>
            <button className="mt-2 text-sm font-semibold text-accent hover:underline" onClick={() => copy(gen.hashtags.join(' '))}>Copy hashtags</button>
          </section>
          <section className="card p-6"><h2 className="font-display text-lg font-bold">Platform variants</h2>
            <div className="mt-4 flex flex-wrap gap-2">{PLATFORMS.map(p => <button key={p} onClick={() => setPlatform(p)}
              className={platform === p ? 'chip-on' : 'chip-off'}>{platformLabel(p)}</button>)}</div>
            <textarea className="input mt-4" rows={6} value={gen.variants[platform] ?? ''} onChange={e => setGen({ ...gen, variants: { ...gen.variants, [platform]: e.target.value } })} />
            <button className="mt-2 text-sm font-semibold text-accent hover:underline" onClick={() => copy(gen.variants[platform] ?? '')}>Copy {platformLabel(platform)} version</button>
          </section>
        </div>}
      </>}
  </Shell>;
}
export default function Page() { return <Suspense fallback={<Loading />}><Studio /></Suspense>; }
