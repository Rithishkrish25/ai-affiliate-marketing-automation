import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ok, err, trackingUrlFor } from '@/lib/api';
import { generateContent } from '@/lib/services/ai';
const Body = z.object({ productId: z.string(), tone: z.enum(['friendly', 'premium', 'urgent', 'informative']).default('friendly'), save: z.boolean().default(true) });
export async function POST(req: Request) {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err('Select a product and tone.');
  const product = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
  if (!product || product.userId !== user.id) return err('Product not found.', 404);
  const gen = await generateContent(product, parsed.data.tone, trackingUrlFor(product.slug, req));
  let content = null;
  if (parsed.data.save) {
    content = await prisma.contentItem.create({ data: { userId: user.id, productId: product.id, tone: parsed.data.tone, source: gen.source, captions: gen.captions, description: gen.description, hashtags: gen.hashtags, variants: gen.variants, status: 'draft' } });
  }
  return ok({ generated: gen, content });
}
