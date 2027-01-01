import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { runScheduler } from '@/lib/services/scheduler';
import { ok, err } from '@/lib/api';
/** Authenticated "Run scheduler now" for live demos (same engine as cron). */
export async function POST() {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const outcomes = await runScheduler({ userId: user.id });
  await prisma.automationRun.create({
    data: { userId: user.id, type: 'scheduler', status: 'success', summary: outcomes.length ? `Scheduler processed ${outcomes.length} due post(s): ${outcomes.map(o => o.status).join(', ')}.` : 'Scheduler ran — no posts were due.', details: { outcomes: outcomes.map(o => ({ ...o })) }, finishedAt: new Date() },
  });
  return ok({ processed: outcomes.length, outcomes });
}
