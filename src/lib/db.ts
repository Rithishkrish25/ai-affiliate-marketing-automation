import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

// Production: PostgreSQL (Neon) via DATABASE_URL.
// Zero-setup demo fallback: SQLite file (e.g. Vercel /tmp) when no
// Postgres URL is configured. Same Prisma models either way.
const url = process.env.DATABASE_URL || 'file:/tmp/affiliateflow.db';
export const isPostgres = url.startsWith('postgres://') || url.startsWith('postgresql://');

function makeClient(): PrismaClient {
  if (isPostgres) return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  const file = url.replace(/^file:/, '');
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: file }) });
}
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient; dbReady?: Promise<void> };
export const prisma = globalForPrisma.prisma ?? makeClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

/** Ensures tables (SQLite fallback) + demo seed exist. Idempotent. */
export function ensureDb(): Promise<void> {
  if (!globalForPrisma.dbReady) {
    globalForPrisma.dbReady = (async () => {
      if (!isPostgres) {
        const { SQLITE_DDL } = await import('./sqlite-ddl');
        for (const stmt of SQLITE_DDL) await prisma.$executeRawUnsafe(stmt);
      }
      const { seedDemoIfEmpty } = await import('./seed');
      await seedDemoIfEmpty(prisma);
    })().catch((e) => { globalForPrisma.dbReady = undefined; throw e; });
  }
  return globalForPrisma.dbReady;
}
