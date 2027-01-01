import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ok, err } from '@/lib/api';
async function owned(id: string, userId: string) {
  const s = await prisma.schedule.findUnique({ where: { id } });
  return s && s.userId === userId ? s : null;
}
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const s = await owned((await params).id, user.id);
  if (!s) return err('Schedule not found.', 404);
  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if (body.scheduledAt) { const d = new Date(body.scheduledAt); if (isNaN(d.getTime())) return err('Invalid date/time.'); data.scheduledAt = d; data.status = 'scheduled'; data.nextRetryAt = null; }
  if (body.platform) data.platform = body.platform;
  if (body.channel) data.channel = body.channel;
  if (body.action === 'cancel') {
    data.status = 'cancelled';
    await prisma.contentItem.update({ where: { id: s.contentId }, data: { status: 'approved' } });
  }
  const updated = await prisma.schedule.update({ where: { id: s.id }, data });
  return ok({ schedule: updated });
}
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const s = await owned((await params).id, user.id);
  if (!s) return err('Schedule not found.', 404);
  await prisma.schedule.delete({ where: { id: s.id } });
  return ok({ ok: true });
}
