import 'dotenv/config';
import { defineConfig } from 'prisma/config';
// Prisma 7: connection URL lives here (not in schema.prisma).
// Postgres (Neon) in production; SQLite file for the zero-setup demo.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DATABASE_URL || 'file:/tmp/affiliateflow.db' },
});
