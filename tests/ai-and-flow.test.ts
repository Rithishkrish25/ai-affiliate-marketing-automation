import { describe, it, expect, vi, afterEach } from 'vitest';
import { fallbackGenerate, generateContent } from '@/lib/services/ai';
import { canTransition, shouldRetry, nextRetryDelayMinutes, MAX_PUBLISH_ATTEMPTS } from '@/lib/services/content-flow';

const product = { name: 'Wireless Headphones', category: 'Electronics', price: 2999, currency: 'INR', notes: '40-hour battery.' };
describe('AI fallback (Gemini unavailable)', () => {
  afterEach(() => { delete process.env.GEMINI_API_KEY; vi.restoreAllMocks(); });
  it('produces 3 captions, description, 10-15 hashtags and 4 platform variants', () => {
    const g = fallbackGenerate(product, 'premium', 'https://app.example/r/abc');
    expect(g.captions).toHaveLength(3);
    expect(g.description).toContain('affiliate link');
    expect(g.hashtags.length).toBeGreaterThanOrEqual(10);
    expect(g.hashtags.length).toBeLessThanOrEqual(15);
    for (const p of ['instagram', 'whatsapp', 'x', 'linkedin'] as const) expect(g.variants[p]).toContain('/r/abc');
    expect(g.variants.x.length).toBeLessThanOrEqual(280);
    expect(g.source).toBe('fallback');
  });
  it('uses fallback when no Gemini key is configured', async () => {
    delete process.env.GEMINI_API_KEY;
    const g = await generateContent(product, 'friendly', 'https://app.example/r/abc');
    expect(g.source).toBe('fallback');
  });
  it('uses fallback when the Gemini API fails', async () => {
    process.env.GEMINI_API_KEY = 'test-key';
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    const g = await generateContent(product, 'urgent', 'https://app.example/r/abc');
    expect(g.source).toBe('fallback');
    expect(g.captions).toHaveLength(3);
  });
  it('uses Gemini when the API returns valid JSON', async () => {
    process.env.GEMINI_API_KEY = 'test-key';
    const payload = { captions: ['a /r/abc', 'b /r/abc', 'c /r/abc'], description: 'desc', hashtags: ['#One'], variants: { instagram: 'i /r/abc', whatsapp: 'w /r/abc', x: 'x /r/abc', linkedin: 'l /r/abc' } };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }] }) }));
    const g = await generateContent(product, 'friendly', 'https://app.example/r/abc');
    expect(g.source).toBe('gemini');
  });
});
describe('content approval -> schedule status flow', () => {
  it('allows draft->approved->scheduled->published', () => {
    expect(canTransition('draft', 'approved')).toBe(true);
    expect(canTransition('approved', 'scheduled')).toBe(true);
    expect(canTransition('scheduled', 'published')).toBe(true);
    expect(canTransition('scheduled', 'failed')).toBe(true);
    expect(canTransition('failed', 'scheduled')).toBe(true);
  });
  it('blocks skipping human approval', () => {
    expect(canTransition('draft', 'scheduled')).toBe(false);
    expect(canTransition('draft', 'published')).toBe(false);
    expect(canTransition('published', 'draft')).toBe(false);
  });
});
describe('scheduler retry policy', () => {
  it('retries up to 3 attempts with growing backoff', () => {
    expect(shouldRetry(1)).toBe(true);
    expect(shouldRetry(MAX_PUBLISH_ATTEMPTS)).toBe(false);
    expect(nextRetryDelayMinutes(1)).toBeLessThan(nextRetryDelayMinutes(2));
  });
});
