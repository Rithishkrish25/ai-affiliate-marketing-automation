// Build-time schema sync for production Postgres (Neon).
// Runs `prisma db push` only when DATABASE_URL is a Postgres URL, so the
// zero-setup SQLite demo build keeps working locally. Idempotent: db push
// converges the schema without dropping data (no --force-reset /
// --accept-data-loss). Prefers a direct (unpooled) connection for DDL,
// which Neon/Vercel expose alongside the pooled DATABASE_URL.
import { execSync } from 'node:child_process';

const url = process.env.DATABASE_URL || '';
const isPg = url.startsWith('postgres://') || url.startsWith('postgresql://');

if (!isPg) {
  console.log('[push-db] SQLite demo fallback — skipping prisma db push');
  process.exit(0);
}

const direct =
  process.env.DIRECT_URL ||
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.POSTGRES_URL_NON_POOLING ||
  url;

console.log('[push-db] PostgreSQL detected — running prisma db push (schema sync, no data-loss flags)');
execSync('npx prisma db push --schema prisma/schema.prisma', {
  stdio: 'inherit',
  env: { ...process.env, DATABASE_URL: direct },
});
console.log('[push-db] Schema is in sync with Neon PostgreSQL');
