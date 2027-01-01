import { prisma } from '../db';
import { shouldRetry, nextRetryDelayMinutes } from './content-flow';

export interface PublishOutcome { scheduleId: string; status: string; channel: string; message: string }

function appUrl() { return (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, ''); }

/**
 * Publishes all due schedules. Idempotent: each item is claimed with a
 * conditional update (status scheduled -> publishing) so overlapping cron
 * runs can never publish the same item twice.
 * Channels:
 *  - manual: prepares a copy/export package and logs "manual_ready".
 *    It deliberately does NOT claim the post went live on Instagram/WhatsApp.
 *  - n8n: POSTs the content package to the user's configured webhook;
 *    HTTP 2xx = published, otherwise retry with backoff (max 3 attempts).
 *  - instagram_api / whatsapp_api: require approved Meta credentials;
 *    without them the attempt fails honestly with the reason logged.
 */
export async function runScheduler(opts: { userId?: string; now?: Date } = {}): Promise<PublishOutcome[]> {
  const now = opts.now ?? new Date();
  const due = await prisma.schedule.findMany({
    where: {
      status: 'scheduled',
      scheduledAt: { lte: now },
      OR: [{ nextRetryAt: null }, { nextRetryAt: { lte: now } }],
      ...(opts.userId ? { userId: opts.userId } : {}),
    },
    include: { content: true, product: true },
    orderBy: { scheduledAt: 'asc' }, take: 50,
  });
  const outcomes: PublishOutcome[] = [];
  for (const item of due) {
    const claim = await prisma.schedule.updateMany({
      where: { id: item.id, status: 'scheduled' }, data: { status: 'publishing' },
    });
    if (claim.count === 0) continue; // another run claimed it
    const trackingUrl = `${appUrl()}/r/${item.product.slug}`;
    const variants = item.content.variants as Record<string, string>;
    const text = variants[item.platform] ?? (item.content.captions as string[])[0] ?? item.content.description;
    let status = 'published'; let logStatus = 'published'; let message = '';
    try {
      if (item.channel === 'n8n') {
        const settings = await prisma.settings.findUnique({ where: { userId: item.userId } });
        if (!settings?.n8nWebhookUrl) throw new Error('n8n webhook URL is not configured in Settings.');
        const res = await fetch(settings.n8nWebhookUrl, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event: 'affiliateflow.publish', scheduleId: item.id, platform: item.platform, product: { name: item.product.name, trackingUrl, affiliateUrl: item.product.affiliateUrl }, content: { text, captions: item.content.captions, description: item.content.description, hashtags: item.content.hashtags }, scheduledAt: item.scheduledAt.toISOString() }),
          signal: AbortSignal.timeout(15_000),
        });
        if (!res.ok) throw new Error(`n8n webhook returned HTTP ${res.status}`);
        message = 'Delivered to n8n webhook (HTTP ' + res.status + ').';
      } else if (item.channel === 'instagram_api' || item.channel === 'whatsapp_api') {
        throw new Error(item.channel === 'instagram_api'
          ? 'Instagram Graph API credentials/permissions are not configured (Business/Creator account + Facebook Page + approved app permissions required). Use Manual queue or n8n meanwhile.'
          : 'WhatsApp Business Platform credentials are not configured (approved templates + opted-in users required). Use Manual queue or n8n meanwhile.');
      } else {
        logStatus = 'manual_ready';
        message = 'Prepared in the manual publish queue. Copy the content from Content Library and post it; AffiliateFlow does not post to Instagram/WhatsApp without approved API credentials.';
      }
    } catch (e) {
      const attempts = item.attempts + 1;
      const err = (e as Error).message;
      if (shouldRetry(attempts)) {
        const nextRetryAt = new Date(now.getTime() + nextRetryDelayMinutes(attempts) * 60_000);
        await prisma.schedule.update({ where: { id: item.id }, data: { status: 'scheduled', attempts, nextRetryAt, lastError: err } });
        await prisma.publishLog.create({ data: { userId: item.userId, scheduleId: item.id, channel: item.channel, status: 'retry_scheduled', message: `${err} Retry ${attempts}/3 at ${nextRetryAt.toISOString()}.` } });
        outcomes.push({ scheduleId: item.id, status: 'retry_scheduled', channel: item.channel, message: err });
        continue;
      }
      status = 'failed'; logStatus = 'failed'; message = err;
      await prisma.schedule.update({ where: { id: item.id }, data: { status: 'failed', attempts, lastError: err } });
      await prisma.contentItem.update({ where: { id: item.contentId }, data: { status: 'failed' } });
      await prisma.publishLog.create({ data: { userId: item.userId, scheduleId: item.id, channel: item.channel, status: logStatus, message } });
      outcomes.push({ scheduleId: item.id, status, channel: item.channel, message });
      continue;
    }
    await prisma.schedule.update({ where: { id: item.id }, data: { status: 'published', publishedAt: now, attempts: item.attempts + 1, lastError: null } });
    await prisma.contentItem.update({ where: { id: item.contentId }, data: { status: 'published' } });
    await prisma.publishLog.create({ data: { userId: item.userId, scheduleId: item.id, channel: item.channel, status: logStatus, message } });
    outcomes.push({ scheduleId: item.id, status, channel: item.channel, message });
  }
  return outcomes;
}
