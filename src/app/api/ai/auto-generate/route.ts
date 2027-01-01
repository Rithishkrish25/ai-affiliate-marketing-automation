import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ok, err, trackingUrlFor } from '@/lib/api';
import { generateContent, type Tone } from '@/lib/services/ai';
export async function POST(req: Request) {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const settings = await prisma.settings.findUnique({ where: { userId: user.id } });
  const tone = ((settings?.defaultTone as Tone) || 'friendly');
  const products = await prisma.product.findMany({ where: { userId: user.id, status: 'active' } });
  const run = await prisma.automationRun.create({ data: { userId: user.id, type: 'auto_generate', status: 'running', summary: `Generating content for ${products.length} active products…` } });
  const results: { product: string; status: string; source?: string; error?: string }[] = [];
  for (const p of products) {
    try {
      const gen = await generateContent(p, tone, trackingUrlFor(p.slug, req));
      await prisma.contentItem.create({ data: { userId: user.id, productId: p.id, tone, source: gen.source, captions: gen.captions, description: gen.description, hashtags: gen.hashtags, variants: gen.variants, status: 'draft' } });
      results.push({ product: p.name, status: 'success', source: gen.source });
    } catch (e) { results.push({ product: p.name, status: 'failed', error: (e as Error).message }); }
  }
  const failed = results.filter(r => r.status === 'failed').length;
  const updated = await prisma.automationRun.update({
    where: { id: run.id },
    data: { status: failed === 0 ? 'success' : failed === results.length ? 'failed' : 'partial', summary: `Generated content for ${results.length - failed}/${results.length} active products (${tone} tone).`, details: { results }, finishedAt: new Date() },
  });
  return ok({ run: updated, results });
}
