import { describe, it, expect } from 'vitest';
import { buildRedirectUrl, validateAffiliateUrl, isBotUserAgent, deviceFromUserAgent, isDuplicateClick, slugify } from '@/lib/services/tracking';

describe('affiliate parameter preservation (critical)', () => {
  const original = 'https://www.amazon.in/dp/B0XYZ123?tag=rithish-21&linkCode=ogi&th=1&psc=1&utm_source=instagram&subid=campaign_42&ref_=as_li_ss_tl';
  it('redirect URL is byte-for-byte the original affiliate URL', () => {
    expect(buildRedirectUrl(original)).toBe(original);
  });
  it('does not add UTM or reorder parameters', () => {
    const out = buildRedirectUrl(original);
    expect(out.split('?')[1]).toBe('tag=rithish-21&linkCode=ogi&th=1&psc=1&utm_source=instagram&subid=campaign_42&ref_=as_li_ss_tl');
  });
  it('validation stores the URL exactly as provided', () => {
    const v = validateAffiliateUrl(original);
    expect(v.ok).toBe(true);
    if (v.ok) expect(v.url).toBe(original);
  });
  it('rejects non-http and malformed URLs', () => {
    expect(validateAffiliateUrl('javascript:alert(1)').ok).toBe(false);
    expect(validateAffiliateUrl('not a url').ok).toBe(false);
    expect(validateAffiliateUrl('ftp://example.com/x').ok).toBe(false);
  });
});
describe('click filtering', () => {
  it('flags bots and preview crawlers', () => {
    expect(isBotUserAgent('facebookexternalhit/1.1')).toBe(true);
    expect(isBotUserAgent('WhatsApp/2.0')).toBe(true);
    expect(isBotUserAgent(null)).toBe(true);
    expect(isBotUserAgent('Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile')).toBe(false);
  });
  it('detects device', () => {
    expect(deviceFromUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Mobile')).toBe('mobile');
    expect(deviceFromUserAgent('Mozilla/5.0 (Windows NT 10.0) Chrome/120')).toBe('desktop');
    expect(deviceFromUserAgent('Mozilla/5.0 (iPad; CPU OS 17_0)')).toBe('tablet');
  });
  it('flags duplicates inside 30 seconds only', () => {
    const now = new Date('2027-01-01T10:00:30Z');
    expect(isDuplicateClick(new Date('2027-01-01T10:00:10Z'), now)).toBe(true);
    expect(isDuplicateClick(new Date('2027-01-01T09:59:00Z'), now)).toBe(false);
    expect(isDuplicateClick(null, now)).toBe(false);
  });
  it('slugifies product names with a unique suffix', () => {
    expect(slugify('Wireless Headphones Pro!')).toMatch(/^wireless-headphones-pro-[0-9a-f]{6}$/);
  });
});
