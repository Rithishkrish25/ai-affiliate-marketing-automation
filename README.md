# AffiliateFlow — AI-Powered Affiliate Marketing Automation System

A functional, end-to-end automation platform for affiliate marketers, built for the
**KEMSOL Infotech** practical assignment. A marketer adds a product with an
affiliate link, AI generates promotional content, the marketer approves and schedules it, a
backend scheduler publishes it (manual queue / n8n webhook / official Meta APIs when approved),
clicks on the short tracking link are recorded, and the analytics dashboard measures performance.

**Live demo:** https://affiliateflow-swart.vercel.app
**Demo login:** `demo@affiliateflow.app` / `Demo@12345` (sample products/content/clicks are
clearly labelled "sample" in the UI).

## The core workflow (works end-to-end)

1. Marketer adds a product with its affiliate link (stored exactly as pasted).
2. The system creates a short tracking link: `/r/[slug]`.
3. Gemini API generates 3 caption variations, a description, 10–15 hashtags and platform
   variants (Instagram, WhatsApp, X, LinkedIn) in 4 tones. If `GEMINI_API_KEY` is missing or
   the API fails, a smart template fallback generates the content instead — the UI always
   labels the source ("Gemini" vs "Template fallback"), so the demo never breaks.
4. The marketer reviews, edits and **approves** the content (human approval is mandatory —
   drafts cannot be scheduled).
5. Approved content is scheduled in the content calendar (month view + upcoming list).
6. The backend scheduler (`/api/cron/publish`, protected by `CRON_SECRET`, called by Vercel
   Cron) publishes due posts and logs every attempt. An authenticated "Run scheduler now"
   button runs the identical engine instantly for demos. Failures retry up to 3 times with
   backoff; jobs are idempotent (conditional claim), so overlapping runs cannot double-publish.
7. A click on `/r/[slug]` is recorded (timestamp, product, referrer, device, user agent,
   hashed IP; bots and 30-second duplicates are flagged) and then 302-redirected to the
   **exact original affiliate URL**.
8. The analytics dashboard updates: KPI cards, clicks over the last 14 days, top products,
   posts by platform, devices, upcoming posts and recent activity.

## Architecture

```mermaid
flowchart LR
  U[Marketer browser] --> N[Next.js App Router<br/>pages + API routes]
  N --> A[Auth: bcrypt + signed<br/>httpOnly cookie session]
  N --> S[Services: AI, scheduler,<br/>tracking, content flow]
  S --> DB[(PostgreSQL on Neon<br/>via Prisma ORM)]
  S --> G[Gemini API<br/>+ template fallback]
  C[Vercel Cron / n8n] -->|Bearer CRON_SECRET| P[/api/cron/publish/]
  P --> S
  S --> M[Manual publish queue]
  S --> W[n8n webhook]
  S --> META[Instagram / WhatsApp<br/>official APIs*]
  V[Visitor] --> R[/r/slug/]
  R --> DB
  R -->|302 exact URL| AFF[Affiliate network]
```

\* Official Meta APIs require approved credentials/permissions (see limitations below);
the channels are implemented as honest, logged placeholders until then.

### Code structure

```
src/app/            Pages (landing, auth, dashboard, products, studio, content,
                    calendar, analytics, automation, settings) + API routes + /r/[slug]
src/components/     App shell, toasts, auth form
src/lib/db.ts       Prisma client (Postgres adapter / SQLite demo fallback), ensure+seed
src/lib/auth.ts     Password hashing, JWT cookie sessions, requireUser()
src/lib/services/   ai.ts (Gemini + fallback), scheduler.ts (publish engine),
                    tracking.ts (slug/redirect/bot/duplicate logic), content-flow.ts
src/lib/seed.ts     Idempotent demo seed (labelled sample data)
prisma/             schema.template.prisma (source of truth), schema.prisma (generated),
                    seed.ts
scripts/            prepare-db.mjs — picks Postgres vs SQLite provider from DATABASE_URL
tests/              Vitest unit + integration tests
```

## Database schema

Tables: `users`, `products`, `content_items`, `schedules`, `click_events`,
`automation_runs`, `publish_logs`, `settings` — with foreign keys (cascade deletes) and
indexes on `userId`, `slug`, `scheduledAt`, `(status, scheduledAt)`, `(userId, createdAt)`.
Every row is owned by a `userId`; every API route checks the session and ownership, so
marketers only ever see their own data. Content status flow:
`draft → approved → scheduled → published | failed` (enforced in `content-flow.ts` and the API).

## Technical decisions and why

| Decision | Why |
|---|---|
| Next.js App Router + API routes (single deployable) | Company-preferred stack; frontend, backend and cron endpoint ship as one Vercel deployment — simplest to operate and demo. |
| Prisma 7 + driver adapters (`@prisma/adapter-pg` / `adapter-better-sqlite3`) | Type-safe data layer; adapters avoid native query-engine binaries in serverless. |
| PostgreSQL (Neon) in production, SQLite fallback locally | Production target is Neon via `DATABASE_URL`. When no Postgres URL is configured, the same Prisma models run on a SQLite file so anyone can run/demo the app with zero setup. The fallback is disclosed in Settings and `/api/health`; data resets on redeploy in that mode. |
| Custom auth (bcryptjs + `jose` signed httpOnly cookie) | No external auth dependency; full control over session + per-route ownership checks. Passwords are hashed, never stored in plain text. |
| Gemini with template fallback | AI quality when a key exists; the workflow still completes (and is honestly labelled) when it does not. |
| Scheduler as protected cron endpoint + manual trigger | Vercel Hobby cron runs daily; the authenticated "Run scheduler now" button runs the same engine for live demos. An external scheduler/n8n can also call the endpoint with the secret. |
| Idempotent publish claim + retry with backoff | Overlapping cron runs cannot double-post; transient webhook failures recover automatically (max 3 attempts), every attempt is audit-logged. |
| No UTM appended to affiliate URLs | See parameter preservation below — attribution is stored on our side. |
| Lightweight SVG/CSS charts | Analytics without a heavy chart dependency; faster loads, full design control. |

## How affiliate tracking parameters are preserved

The affiliate URL is **stored exactly as the marketer pasted it** and the redirect target is
that exact string (`buildRedirectUrl` returns it untouched). Parameters are never added,
removed or reordered, and no UTM parameters are appended — so the affiliate network's own
tracking (`tag`, `subid`, `affExtParam1`, …) works exactly as if the visitor clicked the
original link. Campaign attribution (product, content, referrer, device) is recorded in our
`click_events` table instead. This exactness is covered by unit tests using a URL with
multiple tracking parameters, and was verified live (302 `Location` byte-for-byte equal).

## Instagram & WhatsApp publishing — permissions and limitations (honest)

- **Instagram Graph API** requires an Instagram Business/Creator account linked to a Facebook
  Page, a Meta app, and approved permissions (`instagram_content_publish`, etc.) after Meta
  App Review. Without those, real posting is not possible through official channels.
- **WhatsApp Business Platform** requires a WhatsApp Business account, approved message
  templates for marketing messages, opted-in recipients, and respect for the 24-hour
  customer-service window.
- This project therefore ships a **publishing queue with three channels**:
  1. **Manual queue** (default, works immediately): the scheduler prepares the content
     package and logs `manual_ready`; the marketer copies the platform variant and posts.
     The UI and logs never claim the post went live on Instagram/WhatsApp.
  2. **n8n webhook**: configure your webhook URL in Settings; the scheduler POSTs the full
     content package and treats HTTP 2xx as published. An importable workflow template
     (webhook → per-platform formatting → official-API placeholder nodes → HTTP 200) with
     setup instructions is in [`docs/n8n/`](docs/n8n/README.md).
  3. **Official API channels**: selectable, but they fail honestly with the exact permission
     requirement logged until `INSTAGRAM_ACCESS_TOKEN` / `WHATSAPP_ACCESS_TOKEN` and Meta
     approval exist.
- No unofficial automation, scraping or policy-violating methods are used anywhere.

## Setup

```bash
npm install
cp .env.example .env   # fill in values (all optional for the SQLite demo mode)
npm run db:push        # create tables (Postgres if DATABASE_URL is set, else SQLite)
npm run db:seed        # optional: demo user + labelled sample data (idempotent)
npm run dev            # http://localhost:3000
```

Environment variables (see `.env.example`): `DATABASE_URL`, `DIRECT_URL` (Neon/Postgres),
`GEMINI_API_KEY` (optional; fallback otherwise), `SESSION_SECRET`, `CRON_SECRET`,
`NEXT_PUBLIC_APP_URL`. Never commit real secrets — `.env*` is gitignored except the example.

## Deployment (Vercel + Neon)

1. Create a Neon Postgres database and copy its connection string.
2. Import this repo into Vercel (framework preset: Next.js).
3. Set env vars: `DATABASE_URL` (Neon pooled URL), `SESSION_SECRET`, `CRON_SECRET`,
   `GEMINI_API_KEY`, `NEXT_PUBLIC_APP_URL` (your production URL).
4. Deploy. `vercel.json` registers the daily cron for `/api/cron/publish`
   (Vercel sends `Authorization: Bearer $CRON_SECRET` automatically).
5. Deploy — the build runs `prisma db push` automatically when `DATABASE_URL` is a
   Postgres URL (`scripts/push-db-if-postgres.mjs`, schema sync only, no data-loss
   flags), and the demo user + labelled sample data seed on first request if the DB
   is empty. **Production status (2027-01-01): Neon PostgreSQL and the Gemini API
   key are connected on Vercel and live-verified** (`/api/health` reports
   `database: postgresql`, `geminiConfigured: true`; AI Studio source badge: Gemini).

## Tests

```bash
npm test          # Vitest: 19 tests
npm run typecheck
npm run lint
npm run build
```

Coverage: redirect preserves affiliate parameters exactly; URL validation; bot/device/
duplicate click logic; AI fallback when Gemini is missing/failing and Gemini parsing when it
succeeds; approval→schedule status transitions (including blocking approval-skipping);
scheduler retry policy; and integration tests on a real database for user data isolation,
scheduler publishing due items + idempotency, n8n failure retries, and click KPI filtering.

## Known limitations

- Without `GEMINI_API_KEY`, content comes from the template fallback (labelled in the UI).
- Without a Postgres `DATABASE_URL`, the app runs on the SQLite demo fallback; data does not
  persist across redeploys/cold starts in that mode.
- Real Instagram/WhatsApp posting needs Meta-approved credentials (above); manual queue and
  n8n channels work today.
- Vercel Hobby cron is daily; use "Run scheduler now" or an external scheduler/n8n Cron node
  calling `/api/cron/publish?secret=…` for minute-level scheduling.
- Caption A/B variants: every generation produces 3 caption variations; the marketer
  picks the variant to approve/schedule, and per-product click analytics show which
  products and posts perform. Automated winner selection is future work.

## Future improvements

- Official Instagram/WhatsApp publishing once Meta app review is approved.
- Conversion tracking via affiliate network postbacks; revenue/commission analytics.
- Caption A/B testing with automatic winner promotion; best-time-to-post suggestions.
- Image generation for posts; bulk CSV product import; team workspaces with roles.
- Queue-based scheduler (e.g. Upstash QStash) for minute-level, at-scale publishing.

## Progress log

- **Core workflow built first:** auth with per-user data isolation, product management
  with tracking links, AI Studio (Gemini + labelled template fallback, 3 caption A/B
  variants per generation), human approval, calendar scheduling, idempotent backend
  scheduler with retries and publish logs, click tracking with exact
  affiliate-parameter preservation, analytics dashboard, automation page and settings.
- **Production connected and verified live:** deployed on Vercel with Neon PostgreSQL
  (`affiliateflow-db`) and the Gemini API key connected; build-time `prisma db push`
  schema sync added. The full workflow was verified on production — Gemini-generated
  content (source badge: Gemini), approval → schedule → scheduler publish log, exact
  affiliate-parameter redirect, analytics update, and data persistence across
  re-login on Neon. `/api/health` reports `database: postgresql`,
  `geminiConfigured: true`.
- **Automation template:** importable n8n workflow in [`docs/n8n/`](docs/n8n/README.md)
  (webhook → per-platform formatting → disabled official Instagram/WhatsApp API
  placeholder nodes → HTTP 200), linked from Settings.
- **Quality:** 19 automated tests passing; typecheck, lint and production build clean;
  desktop + mobile UI screenshot-checked; final QA round run against the live site.
