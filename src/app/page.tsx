import Link from 'next/link';
import { Icon, Logo } from '@/components/icons';
const STEPS = [
  ['box', 'Add a product', 'Paste any affiliate link. AffiliateFlow creates a short tracking link without touching the original tracking parameters.'],
  ['spark', 'Generate with AI', 'Gemini writes captions, a description, hashtags and platform variants for Instagram, WhatsApp, X and LinkedIn.'],
  ['check', 'Approve & schedule', 'You review and approve every post — nothing publishes without a human check. Then place it on the calendar.'],
  ['send', 'Automate publishing', 'The backend scheduler (or your n8n workflow) publishes at the scheduled time and logs every attempt with retries.'],
  ['click', 'Track every click', 'Each tracking-link click is recorded with device and referrer, filtered for bots and duplicates.'],
  ['chart', 'Measure what works', 'Analytics show clicks over time, top products and platform performance so you double down on winners.'],
] as const;
const BARS = [34, 48, 40, 62, 55, 78, 70, 92, 84, 100, 88, 96];
function Preview() {
  return <div className="relative min-w-0" aria-label="Preview of the AffiliateFlow dashboard with sample data">
    <div className="absolute -inset-6 rounded-[32px] bg-accent-soft/70" aria-hidden="true" />
    <div className="relative overflow-hidden rounded-3xl border border-ink/[.08] bg-white shadow-preview">
      <div className="flex items-center gap-2 border-b border-ink/[.07] bg-accent-mist/70 px-5 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-accent/70" /><span className="h-2.5 w-2.5 rounded-full bg-accent/40" /><span className="h-2.5 w-2.5 rounded-full bg-accent/20" />
        <span className="ml-3 truncate rounded-md bg-white px-2.5 py-1 text-xs font-medium text-ink/55">affiliateflow-swart.vercel.app/dashboard</span>
        <span className="badge ml-auto shrink-0 bg-white text-accent-dark ring-1 ring-accent/25">Sample data</span>
      </div>
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-lg font-bold">Good morning, Marketer</p>
          <span className="badge bg-accent text-white">Automation on</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[['Products', '3'], ['Scheduled', '5'], ['Total clicks', '126']].map(([l, v]) => <div key={l} className="rounded-2xl border border-ink/[.07] bg-paper/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/45">{l}</p>
            <p className="tnum mt-1 text-2xl font-extrabold tracking-tight">{v}</p></div>)}
        </div>
        <div className="mt-4 rounded-2xl border border-ink/[.07] p-4">
          <div className="flex items-center justify-between"><p className="text-sm font-bold">Clicks — last 14 days</p><span className="badge bg-accent-soft text-accent-dark">+38% this week</span></div>
          <div className="mt-4 flex h-24 items-end gap-1.5">{BARS.map((h, i) => <div key={i} className={`flex-1 rounded-t-md ${i === BARS.length - 3 ? 'bg-accent' : 'bg-accent/35'}`} style={{ height: `${h}%` }} />)}</div>
        </div>
        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-accent-mist p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-white"><Icon name="spark" className="h-[18px] w-[18px]" /></span>
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-sm font-bold">AI caption ready for approval <span className="badge bg-accent text-white">Gemini</span></p>
            <p className="mt-1 truncate text-sm text-ink/60">“Silence the noise, keep the music — 40% off today…” · Instagram · 12 hashtags</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-ink/60">
          <span className="inline-flex items-center gap-1.5"><Icon name="link" className="h-4 w-4 text-accent" />/r/sample-headphones</span>
          <span className="inline-flex items-center gap-1.5"><Icon name="click" className="h-4 w-4 text-accent" />21 clicks · exact redirect</span>
          <span className="inline-flex items-center gap-1.5"><Icon name="calendar" className="h-4 w-4 text-accent" />Next post 6:30 PM IST</span>
        </div>
      </div>
    </div>
  </div>;
}
export default function Landing() {
  return <div className="min-h-screen overflow-x-clip">
    <header className="sticky top-0 z-40 border-b border-ink/[.07] bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
        <Logo />
        <nav className="flex items-center gap-1.5 text-sm font-semibold sm:gap-3" aria-label="Main">
          <a href="#how" className="hidden px-3 py-2 text-ink/65 transition hover:text-accent sm:block">How it works</a>
          <Link href="/login" className="rounded-xl px-3 py-2 transition hover:text-accent">Log in</Link>
          <Link href="/register" className="btn-primary px-4 sm:px-5">Start free</Link>
        </nav>
      </div>
    </header>
    <section className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-12 lg:grid-cols-[1.02fr_.98fr] lg:pb-24 lg:pt-20 [&>*]:min-w-0">
      <div className="min-w-0">
        <p className="eyebrow inline-flex max-w-full items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-[11px] sm:text-[12px]"><Icon name="spark" className="h-3.5 w-3.5" />AI affiliate marketing automation</p>
        <h1 className="mt-6 font-display text-[38px] font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-[64px]">One workflow from product link to <span className="text-accent">measured clicks.</span></h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/65">Add a product, let Gemini write the promotion, approve it, schedule it — and watch tracked clicks land in your analytics. A working end-to-end automation, not a set of screens.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/register" className="btn-primary w-full px-7 py-3.5 text-base sm:w-auto">Create your account</Link>
          <Link href="/login" className="btn-ghost w-full px-7 py-3.5 text-base sm:w-auto">Open the live demo</Link>
        </div>
        <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink/50">
          <Icon name="shield" className="h-4 w-4 text-accent" />
          Demo login <span className="font-semibold text-ink">demo@affiliateflow.app</span> / <span className="font-semibold text-ink">Demo@12345</span> — sample data is clearly labelled.
        </p>
        <dl className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-ink/10 border-y border-ink/10 py-5">
          {[['8 steps', 'one automation'], ['4 platforms', 'IG · WA · X · LinkedIn'], ['19 tests', 'all passing']].map(([v, l]) => <div key={l} className="px-4 first:pl-0">
            <dt className="sr-only">{l}</dt><dd className="tnum text-lg font-extrabold tracking-tight">{v}</dd><dd className="mt-0.5 text-xs leading-snug text-ink/50">{l}</dd></div>)}
        </dl>
      </div>
      <Preview />
    </section>
    <section className="border-y border-ink/[.07] bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 py-5 text-sm font-semibold text-ink/55">
        <span className="inline-flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-accent" />Human approval before publishing</span>
        <span className="inline-flex items-center gap-2"><Icon name="link" className="h-4 w-4 text-accent" />Affiliate parameters preserved exactly</span>
        <span className="inline-flex items-center gap-2"><Icon name="flow" className="h-4 w-4 text-accent" />Scheduler + n8n + publish logs</span>
        <span className="inline-flex items-center gap-2"><Icon name="shield" className="h-4 w-4 text-accent" />Official Meta APIs only</span>
      </div>
    </section>
    <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16 lg:py-24">
      <p className="eyebrow">How it works</p>
      <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">From affiliate link to analytics, without the manual busywork.</h2>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {STEPS.map(([icon, t, b], i) => <article key={t} className="card-hover group p-6">
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent transition group-hover:bg-accent group-hover:text-white"><Icon name={icon} /></span>
            <span className="tnum font-display text-lg font-bold text-ink/20">{String(i + 1).padStart(2, '0')}</span>
          </div>
          <h3 className="mt-5 text-lg font-bold tracking-tight">{t}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-ink/60">{b}</p>
        </article>)}
      </div>
      <div className="mt-14 overflow-hidden rounded-3xl border border-accent/20 bg-accent-mist px-6 py-12 text-center sm:px-12">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-white"><Icon name="shield" className="h-6 w-6" /></span>
        <h2 className="mt-5 font-display text-3xl font-bold tracking-tight">Honest publishing, official APIs only</h2>
        <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-ink/65">Instagram and WhatsApp publishing use official Meta APIs when your approved credentials exist, an n8n webhook when you prefer your own workflow, and a manual copy/export queue that works today. Every attempt is logged — we never claim a post went live when it did not.</p>
        <Link href="/register" className="btn-primary mt-8 px-7 py-3.5 text-base">Try the workflow</Link>
      </div>
    </section>
    <footer className="border-t border-ink/[.07] bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-ink/50">
        <Logo size="text-lg" />
        <span>AffiliateFlow — built for the KEMSOL Infotech practical assignment.</span>
        <span className="font-medium">Next.js · PostgreSQL (Neon) · Prisma · Gemini API</span>
      </div>
    </footer>
  </div>;
}
