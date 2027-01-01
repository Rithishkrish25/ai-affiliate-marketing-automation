// Chooses the Prisma provider from DATABASE_URL, generating
// prisma/schema.prisma from prisma/schema.template.prisma.
// Postgres URL -> postgresql (production, Neon). Anything else -> SQLite
// demo fallback so the app runs with zero external setup.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const url = process.env.DATABASE_URL || '';
const isPg = url.startsWith('postgres://') || url.startsWith('postgresql://');
const src = existsSync('prisma/schema.template.prisma') ? 'prisma/schema.template.prisma' : 'prisma/schema.prisma';
let schema = readFileSync(src, 'utf8');
if (!isPg) {
  schema = schema
    .replace('provider = "postgresql"', 'provider  = "sqlite"')
    .replace(/\n\s*directUrl = env\("DIRECT_URL"\)/, '');
  console.log('[prepare-db] SQLite demo fallback (no Postgres DATABASE_URL set)');
} else {
  console.log('[prepare-db] PostgreSQL (Neon) provider');
}
writeFileSync('prisma/schema.prisma', schema);
