import { ensureDb, prisma } from '@/lib/db';
import { runScheduler } from '@/lib/services/scheduler';
import { ok, err } from '@/lib/api';
export const dynamic = 'force-dynamic';
/** Protected scheduler endpoint. Vercel Cron sends Authorization: Bearer CRON_SECRET.
 *  Also accepts ?secret= for external schedulers / n8n Cron nodes. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization') || '';
  const qs = new URL(req.url).searchParams.get('secret') || '';
  if (!secret || (auth !== `Bearer ${secret}` && qs !== secret)) return err('Unauthorized.', 401);
  await ensureDb();
  const outcomes = await runScheduler();
  // Log the run against each affected user for the Automation page.
  const byUser = new Map<string, number>();
  for (const o of outcomes) {
    const s = await prisma.schedule.findUnique({ where: { id: o.scheduleId }, select: { userId: true } });
    if (s) byUser.set(s.userId, (byUser.get(s.userId) ?? 0) + 1);
  }
  for (const [userId, n] of byUser) {
    await prisma.automationRun.create({ data: { userId, type: 'scheduler', status: 'success', summary: `Cron scheduler processed ${n} due post(s).`, details: { outcomes: outcomes.map(o => ({ ...o })) }, finishedAt: new Date() } });
  }
  return ok({ ok: true, processed: outcomes.length, outcomes });
}
