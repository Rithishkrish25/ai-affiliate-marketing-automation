import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ok, err } from '@/lib/api';
export async function GET() {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const valid = { userId: user.id, isBot: false, isDuplicate: false };
  const [products, contentCount, scheduled, totalClicks, upcoming, runs, recentClicks, drafts] = await Promise.all([
    prisma.product.count({ where: { userId: user.id } }),
    prisma.contentItem.count({ where: { userId: user.id } }),
    prisma.schedule.count({ where: { userId: user.id, status: 'scheduled' } }),
    prisma.clickEvent.count({ where: valid }),
    prisma.schedule.findMany({ where: { userId: user.id, status: 'scheduled' }, include: { product: { select: { name: true } } }, orderBy: { scheduledAt: 'asc' }, take: 5 }),
    prisma.automationRun.findMany({ where: { userId: user.id }, orderBy: { startedAt: 'desc' }, take: 5 }),
    prisma.clickEvent.findMany({ where: { userId: user.id }, include: { product: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.contentItem.count({ where: { userId: user.id, status: 'draft' } }),
  ]);
  return ok({ kpis: { products, contentGenerated: contentCount, scheduledPosts: scheduled, totalClicks, draftsAwaitingApproval: drafts }, upcoming, runs, recentClicks });
}
