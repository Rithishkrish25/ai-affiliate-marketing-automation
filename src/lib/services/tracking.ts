import { createHash, randomBytes } from 'crypto';

export function slugify(name: string): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'product';
  return `${base}-${randomBytes(3).toString('hex')}`;
}

/**
 * The redirect target is the EXACT original affiliate URL, returned
 * untouched. We never add, remove or reorder query parameters, so the
 * affiliate network's own tracking (tag, subid, utm, etc.) is preserved
 * byte-for-byte. Campaign attribution is stored on our side instead.
 */
export function buildRedirectUrl(affiliateUrl: string): string {
  return affiliateUrl;
}

export function validateAffiliateUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return { ok: false, error: 'Affiliate link must start with http:// or https://' };
    if (!u.hostname.includes('.')) return { ok: false, error: 'Affiliate link host looks invalid.' };
    return { ok: true, url: raw.trim() }; // stored exactly as provided
  } catch { return { ok: false, error: 'Affiliate link is not a valid URL.' }; }
}

const BOT_RE = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegram|preview|headless|curl|wget|python-requests|axios|monitor|pingdom|uptime/i;
export function isBotUserAgent(ua: string | null | undefined): boolean {
  if (!ua) return true;
  return BOT_RE.test(ua);
}
export function deviceFromUserAgent(ua: string | null | undefined): string {
  if (!ua) return 'unknown';
  if (/ipad|tablet/i.test(ua)) return 'tablet';
  if (/mobi|android|iphone/i.test(ua)) return 'mobile';
  return 'desktop';
}
export function hashIp(ip: string | null | undefined): string | null {
  if (!ip) return null;
  return createHash('sha256').update(ip).digest('hex').slice(0, 32);
}
/** A click is a duplicate if the same hashed IP clicked the same slug within 30s. */
export function isDuplicateClick(lastClickAt: Date | null, now: Date, windowMs = 30_000): boolean {
  if (!lastClickAt) return false;
  return now.getTime() - lastClickAt.getTime() < windowMs;
}
