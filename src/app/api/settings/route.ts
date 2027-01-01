import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { ok, err } from '@/lib/api';
export async function GET() {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const settings = await prisma.settings.upsert({ where: { userId: user.id }, create: { userId: user.id }, update: {} });
  return ok({ settings, integrations: {
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    instagramApiConfigured: Boolean(process.env.INSTAGRAM_ACCESS_TOKEN),
    whatsappApiConfigured: Boolean(process.env.WHATSAPP_ACCESS_TOKEN),
    database: (process.env.DATABASE_URL || '').startsWith('postgres') ? 'PostgreSQL (Neon)' : 'SQLite demo fallback',
  } });
}
export async function PATCH(req: Request) {
  const user = await requireUser(); if (!user) return err('Not logged in.', 401);
  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if ('n8nWebhookUrl' in body) {
    const v = body.n8nWebhookUrl ? String(body.n8nWebhookUrl).trim() : null;
    if (v) { try { new URL(v); } catch { return err('n8n webhook URL is not a valid URL.'); } }
    data.n8nWebhookUrl = v;
  }
  if (body.defaultTone) data.defaultTone = body.defaultTone;
  if (Array.isArray(body.defaultPlatforms)) data.defaultPlatforms = body.defaultPlatforms;
  if (typeof body.autoGenerateOnProduct === 'boolean') data.autoGenerateOnProduct = body.autoGenerateOnProduct;
  const settings = await prisma.settings.upsert({ where: { userId: user.id }, create: { userId: user.id, ...data }, update: data });
  return ok({ settings });
}
