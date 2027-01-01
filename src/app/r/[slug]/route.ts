import { NextResponse } from 'next/server';
import { prisma, ensureDb } from '@/lib/db';
import { buildRedirectUrl, isBotUserAgent, deviceFromUserAgent, hashIp, isDuplicateClick } from '@/lib/services/tracking';
export const dynamic = 'force-dynamic';
/**
 * Click tracking redirect. Records the click on our side, then 302-redirects
 * to the EXACT original affiliate URL — parameters are never modified,
 * removed, reordered, and no UTM is appended.
 */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  await ensureDb();
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return NextResponse.json({ error: 'Tracking link not found.' }, { status: 404 });
  const ua = req.headers.get('user-agent');
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip');
  const ipHash = hashIp(ip);
  const now = new Date();
  const last = ipHash ? await prisma.clickEvent.findFirst({ where: { slug, ipHash }, orderBy: { createdAt: 'desc' }, select: { createdAt: true } }) : null;
  const contentId = new URL(req.url).searchParams.get('c');
  try {
    await prisma.clickEvent.create({
      data: { userId: product.userId, productId: product.id, contentId: contentId || null, slug, referrer: req.headers.get('referer'), userAgent: ua, device: deviceFromUserAgent(ua), ipHash, isBot: isBotUserAgent(ua), isDuplicate: isDuplicateClick(last?.createdAt ?? null, now) },
    });
  } catch (e) { console.error('[tracking] click record failed', e); /* never block the redirect */ }
  return NextResponse.redirect(buildRedirectUrl(product.affiliateUrl), 302);
}
