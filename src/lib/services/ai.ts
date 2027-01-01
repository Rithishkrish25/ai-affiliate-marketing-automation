export type Tone = 'friendly' | 'premium' | 'urgent' | 'informative';
export interface ProductLike { name: string; category: string; price?: number | null; currency?: string; commissionPct?: number | null; notes?: string | null }
export interface GeneratedContent {
  captions: string[]; description: string; hashtags: string[];
  variants: { instagram: string; whatsapp: string; x: string; linkedin: string };
  source: 'gemini' | 'fallback';
}

const priceText = (p: ProductLike) => p.price ? `${p.currency === 'INR' || !p.currency ? '₹' : p.currency + ' '}${p.price.toLocaleString('en-IN')}` : null;

/** Deterministic, high-quality template generator. Used whenever the
 *  Gemini key is missing or the API call fails, so the demo never breaks. */
export function fallbackGenerate(p: ProductLike, tone: Tone, trackingUrl: string): GeneratedContent {
  const price = priceText(p);
  const cat = p.category || 'General';
  const openers: Record<Tone, string[]> = {
    friendly: [`Found something you will actually love — ${p.name}.`, `Quick recommendation for you: ${p.name}.`, `This one made my day: ${p.name}.`],
    premium: [`Introducing ${p.name} — crafted for people who notice quality.`, `Elevate your ${cat.toLowerCase()} routine with ${p.name}.`, `${p.name}. Considered design, honest value.`],
    urgent: [`Limited-time pick: ${p.name} is moving fast.`, `Do not miss this — ${p.name}${price ? ` at ${price}` : ''}.`, `Offer alert: ${p.name} will not stay at this price for long.`],
    informative: [`A closer look at ${p.name} and who it is right for.`, `What to know before you buy ${p.name}.`, `${p.name}: features, value and honest notes.`],
  };
  const closers = [
    `Check the full details here: ${trackingUrl}`,
    `See price, reviews and options: ${trackingUrl}`,
    `Tap to explore: ${trackingUrl}`,
  ];
  const captions = openers[tone].map((o, i) => `${o}${price && i !== 1 ? ` Priced at ${price}.` : ''} ${closers[i]}`);
  const description = `${p.name} is a standout pick in ${cat}${price ? `, available at ${price}` : ''}. ${p.notes ? p.notes + ' ' : ''}We selected it for its balance of quality, everyday usefulness and value for money. Use the link to view full specifications, current offers and buyer reviews before you decide. Disclosure: this post contains an affiliate link; we may earn a commission at no extra cost to you.`;
  const tagBase = [cat, p.name.split(/\s+/).slice(0, 2).join(''), 'MustHave', 'TopPick', 'OnlineShopping', 'DealOfTheDay', 'ProductReview', 'ShopSmart', 'TrendingNow', 'BestBuy', 'AffiliatePick', 'IndiaShopping'];
  const hashtags = [...new Set(tagBase.map(t => '#' + t.replace(/[^A-Za-z0-9]/g, '')))].filter(h => h.length > 2).slice(0, 14);
  const variants = {
    instagram: `${captions[0]}\n\n${hashtags.join(' ')}`,
    whatsapp: `Hi! Sharing a pick I genuinely recommend: *${p.name}*${price ? ` — ${price}` : ''}.\n${description.split('. ')[0]}.\nDetails: ${trackingUrl}`,
    x: `${p.name}${price ? ` at ${price}` : ''} — a ${cat.toLowerCase()} pick worth your attention. ${trackingUrl} ${hashtags.slice(0, 3).join(' ')}`.slice(0, 280),
    linkedin: `Product spotlight: ${p.name} (${cat}). ${description} Details: ${trackingUrl} ${hashtags.slice(0, 5).join(' ')}`,
  };
  return { captions, description, hashtags, variants, source: 'fallback' };
}

async function geminiGenerate(p: ProductLike, tone: Tone, trackingUrl: string, apiKey: string): Promise<GeneratedContent> {
  const prompt = `You are an affiliate marketing copywriter. Product: "${p.name}", category: ${p.category}, price: ${priceText(p) ?? 'not specified'}, notes: ${p.notes ?? 'none'}. Tone: ${tone}. Tracking link to include verbatim: ${trackingUrl}
Return ONLY valid JSON with keys: captions (array of exactly 3 distinct captions, each including the tracking link), description (2-3 sentences, include affiliate disclosure), hashtags (array of 12 hashtags with #), variants (object with instagram, whatsapp, x (max 280 chars), linkedin strings, each including the tracking link). Professional English, no excessive emojis (max 1 per caption).`;
  // Current Flash model first, older Flash as backup if the primary is
  // unavailable for this key/region. Key goes in a header, never the URL.
  const models = [process.env.GEMINI_MODEL || 'gemini-2.5-flash', 'gemini-2.0-flash'];
  let res: Response | null = null;
  let lastStatus = 0;
  for (const model of [...new Set(models)]) {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.8 } }),
      signal: AbortSignal.timeout(20_000),
    });
    if (res.ok) break;
    lastStatus = res.status;
    console.error(`[ai] Gemini model ${model} returned ${res.status}`);
    res = null;
  }
  if (!res) throw new Error(`Gemini API ${lastStatus}`);
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty Gemini response');
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed.captions) || parsed.captions.length < 1 || !parsed.description || !parsed.variants) throw new Error('Malformed Gemini JSON');
  return {
    captions: parsed.captions.slice(0, 3).map(String),
    description: String(parsed.description),
    hashtags: (parsed.hashtags ?? []).slice(0, 15).map(String),
    variants: { instagram: String(parsed.variants.instagram ?? ''), whatsapp: String(parsed.variants.whatsapp ?? ''), x: String(parsed.variants.x ?? '').slice(0, 280), linkedin: String(parsed.variants.linkedin ?? '') },
    source: 'gemini',
  };
}

/** Gemini first; template fallback on missing key or any failure. */
export async function generateContent(p: ProductLike, tone: Tone, trackingUrl: string): Promise<GeneratedContent> {
  const key = process.env.GEMINI_API_KEY;
  if (key) {
    try { return await geminiGenerate(p, tone, trackingUrl, key); }
    catch (e) { console.error('[ai] Gemini failed, using fallback:', (e as Error).message); }
  }
  return fallbackGenerate(p, tone, trackingUrl);
}
