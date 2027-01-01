import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ok, err } from '@/lib/api';
/** Checks each active product's affiliate URL is reachable (HEAD, GET fallback). */
export async function POST() {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const products = await prisma.product.findMany({ where: { userId: user.id, status: 'active' } });
  const results = [];
  for (const p of products) {
    let status = 'unreachable'; let code: number | null = null;
    try {
      let res = await fetch(p.affiliateUrl, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(8000), headers: { 'User-Agent': 'Mozilla/5.0 AffiliateFlow-LinkCheck' } });
      if (res.status === 405 || res.status === 403) res = await fetch(p.affiliateUrl, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(8000), headers: { 'User-Agent': 'Mozilla/5.0 AffiliateFlow-LinkCheck' } });
      code = res.status; status = res.status < 400 ? 'healthy' : 'warning';
    } catch { status = 'unreachable'; }
    results.push({ product: p.name, slug: p.slug, status, httpStatus: code });
  }
  const healthy = results.filter(r => r.status === 'healthy').length;
  await prisma.automationRun.create({ data: { userId: user.id, type: 'link_check', status: healthy === results.length ? 'success' : 'partial', summary: `Link health check: ${healthy}/${results.length} affiliate links healthy.`, details: { results }, finishedAt: new Date() } });
  return ok({ results });
}
