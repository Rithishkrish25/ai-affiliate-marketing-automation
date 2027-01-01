import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ok, err, trackingUrlFor } from '@/lib/api';
export async function GET(req: Request) {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const status = new URL(req.url).searchParams.get('status') || '';
  const items = await prisma.contentItem.findMany({
    where: { userId: user.id, ...(status ? { status } : {}) },
    include: { product: { select: { name: true, slug: true, category: true } }, schedules: { orderBy: { scheduledAt: 'desc' }, take: 1 } },
    orderBy: { createdAt: 'desc' },
  });
  return ok({ items: items.map(i => ({ ...i, trackingUrl: trackingUrlFor(i.product.slug, req) })) });
}
