import Link from 'next/link';
const STEPS = [
  ['Add a product', 'Paste any affiliate link. AffiliateFlow creates a short tracking link without touching the original tracking parameters.'],
  ['Generate with AI', 'Gemini writes captions, a description, hashtags and platform variants for Instagram, WhatsApp, X and LinkedIn.'],
  ['Approve & schedule', 'You review and approve every post — nothing publishes without a human check. Then place it on the calendar.'],
  ['Automate publishing', 'The backend scheduler (or your n8n workflow) publishes at the scheduled time and logs every attempt with retries.'],
  ['Track every click', 'Each tracking-link click is recorded with device and referrer, filtered for bots and duplicates.'],
  ['Measure what works', 'Analytics show clicks over time, top products and platform performance so you double down on winners.'],
];
export default function Landing() {
  return <div className="min-h-screen">
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
      <span className="font-display text-2xl font-bold">Affiliate<span className="text-accent">Flow</span></span>
      <nav className="flex items-center gap-3 text-sm font-semibold">
        <Link href="/login" className="px-3 py-2 hover:text-accent">Log in</Link>
        <Link href="/register" className="btn-primary">Start free</Link>
      </nav>
    </header>
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-10 lg:pt-16 grid lg:grid-cols-2 gap-12 items-center">
      <div>
        <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-accent">AI-powered affiliate marketing automation</p>
        <h1 className="mt-4 font-display text-4xl lg:text-[54px] font-bold leading-[1.08]">One workflow from product link to measured clicks.</h1>
        <p className="mt-5 text-lg leading-relaxed text-ink/65">Add a product, let AI write the promotion, approve it, schedule it — and watch tracked clicks land in your analytics. Built as a working end-to-end automation, not a set of screens.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/register" className="btn-primary px-6 py-3.5 text-base">Create your account</Link>
          <Link href="/login" className="btn-ghost px-6 py-3.5 text-base">Open the live demo</Link>
        </div>
        <p className="mt-4 text-sm text-ink/50">Demo login: <span className="font-semibold text-ink">demo@affiliateflow.app</span> / <span className="font-semibold text-ink">Demo@12345</span> — sample data is clearly labelled.</p>
      </div>
      <div className="card p-6 lg:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-ink/45">The automation workflow</p>
        <ol className="mt-5 space-y-0">
          {['Product + affiliate link', 'Short tracking link /r/[slug]', 'AI caption, description & hashtags', 'Human approval', 'Calendar scheduling', 'Scheduler / n8n publishing + logs', 'Click tracking → exact redirect', 'Analytics dashboard'].map((s, i, a) => (
            <li key={s} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">{i + 1}</span>
                {i < a.length - 1 && <span className="w-px flex-1 bg-ink/15" />}
              </div>
              <p className="pb-5 pt-1.5 font-medium">{s}</p>
            </li>))}
        </ol>
        <p className="rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent-dark"><strong>Tracking-safe by design:</strong> redirects go to your exact original affiliate URL — parameters are never modified, removed or reordered.</p>
      </div>
    </section>
    <section className="border-t border-ink/10 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-display text-3xl font-bold">How it works</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map(([t, b], i) => <div key={t}>
            <p className="font-display text-lg font-bold text-accent">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-2 text-lg font-bold">{t}</h3>
            <p className="mt-2 leading-relaxed text-ink/60">{b}</p>
          </div>)}
        </div>
        <div className="mt-14 rounded-2xl bg-ink px-6 py-10 text-center text-white">
          <h2 className="font-display text-3xl font-bold">Honest publishing, official APIs only</h2>
          <p className="mx-auto mt-3 max-w-2xl text-white/70">Instagram and WhatsApp publishing use official Meta APIs when your approved credentials exist, an n8n webhook when you prefer your own workflow, and a manual copy/export queue that works today. Every attempt is logged — we never claim a post went live when it did not.</p>
          <Link href="/register" className="btn mt-7 bg-white px-6 py-3.5 text-base text-ink hover:bg-accent-soft">Try the workflow</Link>
        </div>
      </div>
    </section>
    <footer className="mx-auto max-w-6xl px-5 py-8 text-sm text-ink/50 flex flex-wrap justify-between gap-3">
      <span>AffiliateFlow — built for the KEMSOL Infotech practical assignment.</span>
      <span>Next.js · PostgreSQL (Neon) · Prisma · Gemini API</span>
    </footer>
  </div>;
}
