import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ok, err } from '@/lib/api';
export async function GET() {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const valid = { userId: user.id, isBot: false, isDuplicate: false };
  const [products, contents, schedules, clicks, recentClicks] = await Promise.all([
    prisma.product.findMany({ where: { userId: user.id } }),
    prisma.contentItem.findMany({ where: { userId: user.id } }),
    prisma.schedule.findMany({ where: { userId: user.id }, include: { product: { select: { name: true } } }, orderBy: { scheduledAt: 'asc' } }),
    prisma.clickEvent.findMany({ where: valid, orderBy: { createdAt: 'desc' } }),
    prisma.clickEvent.findMany({ where: { userId: user.id }, include: { product: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 12 }),
  ]);
  const days: { date: string; clicks: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    const next = new Date(d); next.setDate(next.getDate() + 1);
    days.push({ date: d.toISOString().slice(0, 10), clicks: clicks.filter(c => c.createdAt >= d && c.createdAt < next).length });
  }
  const byProduct = products.map(p => ({ name: p.name, slug: p.slug, clicks: clicks.filter(c => c.productId === p.id).length })).sort((a, b) => b.clicks - a.clicks).slice(0, 6);
  const platforms = ['instagram', 'whatsapp', 'x', 'linkedin'].map(pl => ({ platform: pl, count: schedules.filter(s => s.platform === pl).length }));
  const devices = ['mobile', 'desktop', 'tablet', 'unknown'].map(d => ({ device: d, count: clicks.filter(c => c.device === d).length })).filter(d => d.count > 0);
  return ok({
    kpis: { products: products.length, activeProducts: products.filter(p => p.status === 'active').length, contentGenerated: contents.length, scheduledPosts: schedules.filter(s => s.status === 'scheduled').length, publishedPosts: schedules.filter(s => s.status === 'published').length, totalClicks: clicks.length },
    clicksLast14Days: days, topProducts: byProduct, contentByPlatform: platforms, devices,
    upcoming: schedules.filter(s => s.status === 'scheduled').slice(0, 6),
    recentClicks,
    contentByStatus: ['draft', 'approved', 'scheduled', 'published', 'failed'].map(s => ({ status: s, count: contents.filter(c => c.status === s).length })),
  });
}
