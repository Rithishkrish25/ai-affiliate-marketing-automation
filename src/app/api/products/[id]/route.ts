import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ok, err, trackingUrlFor } from '@/lib/api';
import { validateAffiliateUrl } from '@/lib/services/tracking';

async function owned(id: string, userId: string) {
  const p = await prisma.product.findUnique({ where: { id } });
  return p && p.userId === userId ? p : null;
}
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const p = await owned((await params).id, user.id);
  if (!p) return err('Product not found.', 404);
  return ok({ product: { ...p, trackingUrl: trackingUrlFor(p.slug, req) } });
}
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const p = await owned((await params).id, user.id);
  if (!p) return err('Product not found.', 404);
  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  for (const k of ['name', 'category', 'price', 'currency', 'imageUrl', 'commissionPct', 'notes', 'status']) {
    if (k in body) data[k] = body[k] === '' ? null : body[k];
  }
  if (body.affiliateUrl) {
    const v = validateAffiliateUrl(String(body.affiliateUrl));
    if (!v.ok) return err(v.error);
    data.affiliateUrl = v.url;
  }
  const updated = await prisma.product.update({ where: { id: p.id }, data });
  return ok({ product: { ...updated, trackingUrl: trackingUrlFor(updated.slug, req) } });
}
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const p = await owned((await params).id, user.id);
  if (!p) return err('Product not found.', 404);
  await prisma.product.delete({ where: { id: p.id } });
  return ok({ ok: true });
}
