import { NextResponse } from 'next/server';
export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const err = (message: string, status = 400) => NextResponse.json({ error: message }, { status });
export function trackingUrlFor(slug: string, req?: Request): string {
  const base = process.env.NEXT_PUBLIC_APP_URL && !process.env.NEXT_PUBLIC_APP_URL.includes('localhost')
    ? process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '')
    : req ? new URL(req.url).origin : 'http://localhost:3000';
  return `${base}/r/${slug}`;
}
