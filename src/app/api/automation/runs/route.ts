import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ok, err } from '@/lib/api';
export async function GET() {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const [runs, publishLogs] = await Promise.all([
    prisma.automationRun.findMany({ where: { userId: user.id }, orderBy: { startedAt: 'desc' }, take: 30 }),
    prisma.publishLog.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 30, include: { schedule: { include: { product: { select: { name: true } } } } } }),
  ]);
  return ok({ runs, publishLogs });
}
