import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ok, err } from '@/lib/api';
export async function GET() {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const items = await prisma.schedule.findMany({
    where: { userId: user.id },
    include: { product: { select: { name: true, slug: true } }, content: { select: { captions: true, status: true, variants: true, hashtags: true } }, publishLogs: { orderBy: { createdAt: 'desc' }, take: 3 } },
    orderBy: { scheduledAt: 'asc' },
  });
  return ok({ schedules: items });
}
const Body = z.object({
  contentId: z.string(), platform: z.enum(['instagram', 'whatsapp', 'x', 'linkedin']),
  channel: z.enum(['manual', 'n8n', 'instagram_api', 'whatsapp_api']).default('manual'),
  scheduledAt: z.string(),
});
export async function POST(req: Request) {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err('Choose approved content, a platform and a date/time.');
  const content = await prisma.contentItem.findUnique({ where: { id: parsed.data.contentId } });
  if (!content || content.userId !== user.id) return err('Content not found.', 404);
  if (!['approved', 'scheduled', 'failed'].includes(content.status)) return err('Only approved content can be scheduled. Approve it first (human approval step).');
  const when = new Date(parsed.data.scheduledAt);
  if (isNaN(when.getTime())) return err('Invalid date/time.');
  const schedule = await prisma.schedule.create({
    data: { userId: user.id, productId: content.productId, contentId: content.id, platform: parsed.data.platform, channel: parsed.data.channel, scheduledAt: when, status: 'scheduled' },
  });
  await prisma.contentItem.update({ where: { id: content.id }, data: { status: 'scheduled' } });
  return ok({ schedule }, 201);
}
