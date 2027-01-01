import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ok, err } from '@/lib/api';
import { canTransition } from '@/lib/services/content-flow';
async function owned(id: string, userId: string) {
  const c = await prisma.contentItem.findUnique({ where: { id } });
  return c && c.userId === userId ? c : null;
}
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const c = await owned((await params).id, user.id);
  if (!c) return err('Content not found.', 404);
  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  for (const k of ['captions', 'description', 'hashtags', 'variants', 'tone']) if (k in body) data[k] = body[k];
  if (body.status) {
    if (!canTransition(c.status, body.status)) return err(`Cannot move content from "${c.status}" to "${body.status}". Approve first, then schedule.`);
    data.status = body.status;
  }
  const updated = await prisma.contentItem.update({ where: { id: c.id }, data });
  return ok({ content: updated });
}
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const c = await owned((await params).id, user.id);
  if (!c) return err('Content not found.', 404);
  await prisma.contentItem.delete({ where: { id: c.id } });
  return ok({ ok: true });
}
