import type { PrismaClient } from '@/generated/prisma/client';
import bcrypt from 'bcryptjs';
import { fallbackGenerate } from './services/ai';

export const DEMO_EMAIL = 'demo@affiliateflow.app';
export const DEMO_PASSWORD = 'Demo@12345';

/** Idempotent demo seed: creates the demo marketer + labelled sample data
 *  only when the users table is empty. Safe to run repeatedly. */
export async function seedDemoIfEmpty(prisma: PrismaClient) {
  const count = await prisma.user.count();
  if (count > 0) return { seeded: false };
  const user = await prisma.user.create({
    data: { name: 'Demo Marketer', email: DEMO_EMAIL, passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10) },
  });
  await prisma.settings.create({ data: { userId: user.id, defaultTone: 'friendly', defaultPlatforms: ['instagram', 'whatsapp'], autoGenerateOnProduct: false } });
  const samples = [
    { name: 'Noise-Cancelling Wireless Headphones', category: 'Electronics', price: 2999, commissionPct: 8, slug: 'sample-headphones', affiliateUrl: 'https://www.amazon.in/dp/B0SAMPLE01?tag=demoaffiliate-21&linkCode=ogi&th=1&psc=1', notes: 'Sample product for demonstration. 40-hour battery, Bluetooth 5.3.' },
    { name: 'Stainless Steel Water Bottle 1L', category: 'Home & Kitchen', price: 599, commissionPct: 10, slug: 'sample-bottle', affiliateUrl: 'https://www.amazon.in/dp/B0SAMPLE02?tag=demoaffiliate-21&linkCode=ogi&th=1', notes: 'Sample product for demonstration. Keeps drinks cold for 24 hours.' },
    { name: 'Ergonomic Laptop Stand', category: 'Office', price: 1499, commissionPct: 6, slug: 'sample-laptop-stand', affiliateUrl: 'https://www.flipkart.com/sample-stand/p/itmSAMPLE?affid=demoaffiliate&affExtParam1=desk-setup', notes: 'Sample product for demonstration. Aluminium, 6 height levels.' },
  ];
  const now = Date.now();
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    const product = await prisma.product.create({ data: { userId: user.id, ...s, currency: 'INR', status: 'active', isSample: true } });
    const gen = fallbackGenerate(product, 'friendly', `/r/${s.slug}`);
    const content = await prisma.contentItem.create({
      data: { userId: user.id, productId: product.id, tone: 'friendly', source: 'fallback', captions: gen.captions, description: gen.description, hashtags: gen.hashtags, variants: gen.variants, status: i === 0 ? 'published' : 'approved', isSample: true },
    });
    if (i === 0) {
      const sched = await prisma.schedule.create({ data: { userId: user.id, productId: product.id, contentId: content.id, platform: 'instagram', channel: 'manual', scheduledAt: new Date(now - 2 * 86400_000), status: 'published', publishedAt: new Date(now - 2 * 86400_000), attempts: 1 } });
      await prisma.publishLog.create({ data: { userId: user.id, scheduleId: sched.id, channel: 'manual', status: 'manual_ready', message: 'Sample publish log: prepared in the manual publish queue.' } });
    }
    if (i === 1) {
      await prisma.schedule.create({ data: { userId: user.id, productId: product.id, contentId: content.id, platform: 'whatsapp', channel: 'manual', scheduledAt: new Date(now + 86400_000), status: 'scheduled' } });
      await prisma.contentItem.update({ where: { id: content.id }, data: { status: 'scheduled' } });
    }
    // Sample clicks spread over the last 10 days (labelled sample data).
    const clicks = [9, 7, 5, 3, 1, 0].flatMap((d, j) => Array.from({ length: (i + 1) * (j + 1) }, (_, k) => ({
      userId: user.id, productId: product.id, slug: s.slug, referrer: 'https://www.instagram.com/',
      userAgent: 'Mozilla/5.0 (Linux; Android 14) Mobile', device: k % 3 === 0 ? 'desktop' : 'mobile',
      ipHash: `sample-${i}-${d}-${k}`, isBot: false, isDuplicate: false,
      createdAt: new Date(now - d * 86400_000 - k * 3600_000),
    })));
    await prisma.clickEvent.createMany({ data: clicks });
  }
  await prisma.automationRun.create({ data: { userId: user.id, type: 'auto_generate', status: 'success', summary: 'Sample run: generated content for 3 sample products.', details: { sample: true }, finishedAt: new Date() } });
  return { seeded: true };
}
