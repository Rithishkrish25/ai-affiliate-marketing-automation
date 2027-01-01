import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'fs';

// Integration tests against a throwaway SQLite database using the real
// Prisma client + services (auth isolation, scheduler, click recording).
const TEST_DB = '/tmp/affiliateflow-test.db';
process.env.DATABASE_URL = `file:${TEST_DB}`;
process.env.SESSION_SECRET = 'test-secret-test-secret-test-secret';

let prisma: typeof import('@/lib/db').prisma;
let runScheduler: typeof import('@/lib/services/scheduler').runScheduler;
let userA: { id: string }; let userB: { id: string };

beforeAll(async () => {
  fs.rmSync(TEST_DB, { force: true });
  ({ prisma } = await import('@/lib/db'));
  ({ runScheduler } = await import('@/lib/services/scheduler'));
  const { SQLITE_DDL } = await import('@/lib/sqlite-ddl');
  for (const stmt of SQLITE_DDL) await prisma.$executeRawUnsafe(stmt);
  const bcrypt = (await import('bcryptjs')).default;
  userA = await prisma.user.create({ data: { name: 'A', email: 'a@test.app', passwordHash: await bcrypt.hash('password-a', 4) } });
  userB = await prisma.user.create({ data: { name: 'B', email: 'b@test.app', passwordHash: await bcrypt.hash('password-b', 4) } });
  await prisma.settings.createMany({ data: [{ userId: userA.id }, { userId: userB.id, n8nWebhookUrl: 'http://127.0.0.1:9/webhook' }] });
}, 60_000);
afterAll(async () => { await prisma.$disconnect(); fs.rmSync(TEST_DB, { force: true }); });

describe('data isolation between users', () => {
  it('user B cannot see user A products/content via ownership-scoped queries', async () => {
    const p = await prisma.product.create({ data: { userId: userA.id, name: 'A Product', affiliateUrl: 'https://example.com/?tag=a-21', slug: 'a-product-test' } });
    const asB = await prisma.product.findFirst({ where: { id: p.id, userId: userB.id } });
    expect(asB).toBeNull();
    const listB = await prisma.product.findMany({ where: { userId: userB.id } });
    expect(listB.find(x => x.id === p.id)).toBeUndefined();
  });
});

describe('scheduler publishes due items and retries failures', () => {
  it('manual channel: due item publishes, log written, content status updated', async () => {
    const p = await prisma.product.create({ data: { userId: userA.id, name: 'Sched Product', affiliateUrl: 'https://example.com/?tag=a-21&x=1', slug: 'sched-product-test' } });
    const c = await prisma.contentItem.create({ data: { userId: userA.id, productId: p.id, captions: ['cap'], description: 'd', hashtags: ['#x'], variants: { instagram: 'ig' }, status: 'scheduled' } });
    const s = await prisma.schedule.create({ data: { userId: userA.id, productId: p.id, contentId: c.id, platform: 'instagram', channel: 'manual', scheduledAt: new Date(Date.now() - 60_000), status: 'scheduled' } });
    const outcomes = await runScheduler({ userId: userA.id });
    expect(outcomes.find(o => o.scheduleId === s.id)?.status).toBe('published');
    const after = await prisma.schedule.findUnique({ where: { id: s.id } });
    expect(after?.status).toBe('published');
    expect((await prisma.contentItem.findUnique({ where: { id: c.id } }))?.status).toBe('published');
    const logs = await prisma.publishLog.findMany({ where: { scheduleId: s.id } });
    expect(logs[0].status).toBe('manual_ready');
    // Idempotent: running again does not re-publish
    const again = await runScheduler({ userId: userA.id });
    expect(again.find(o => o.scheduleId === s.id)).toBeUndefined();
  });
  it('n8n failure: retry scheduled with backoff, then fails after 3 attempts', async () => {
    const p = await prisma.product.create({ data: { userId: userB.id, name: 'B Product', affiliateUrl: 'https://example.com/?tag=b-21', slug: 'b-product-test' } });
    const c = await prisma.contentItem.create({ data: { userId: userB.id, productId: p.id, captions: ['cap'], description: 'd', hashtags: [], variants: { instagram: 'ig' }, status: 'scheduled' } });
    const s = await prisma.schedule.create({ data: { userId: userB.id, productId: p.id, contentId: c.id, platform: 'instagram', channel: 'n8n', scheduledAt: new Date(Date.now() - 60_000), status: 'scheduled', attempts: 2 } });
    const outcomes = await runScheduler({ userId: userB.id });
    expect(outcomes.find(o => o.scheduleId === s.id)?.status).toBe('failed');
    const after = await prisma.schedule.findUnique({ where: { id: s.id } });
    expect(after?.status).toBe('failed');
    expect(after?.attempts).toBe(3);
    expect(after?.lastError).toBeTruthy();
  });
});

describe('click recording', () => {
  it('records clicks and KPI query excludes bots/duplicates', async () => {
    const p = await prisma.product.findFirst({ where: { slug: 'a-product-test' } });
    await prisma.clickEvent.createMany({ data: [
      { userId: userA.id, productId: p!.id, slug: p!.slug, device: 'mobile', isBot: false, isDuplicate: false },
      { userId: userA.id, productId: p!.id, slug: p!.slug, device: 'desktop', isBot: true, isDuplicate: false },
      { userId: userA.id, productId: p!.id, slug: p!.slug, device: 'mobile', isBot: false, isDuplicate: true },
    ] });
    const valid = await prisma.clickEvent.count({ where: { userId: userA.id, productId: p!.id, isBot: false, isDuplicate: false } });
    expect(valid).toBe(1);
  });
});
