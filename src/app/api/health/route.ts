import { prisma, ensureDb, isPostgres } from '@/lib/db';
import { ok } from '@/lib/api';
export async function GET() {
  await ensureDb();
  const users = await prisma.user.count();
  return ok({ ok: true, database: isPostgres ? 'postgresql' : 'sqlite-demo-fallback', geminiConfigured: Boolean(process.env.GEMINI_API_KEY), users });
}
