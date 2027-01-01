export async function api<T = Record<string, unknown>>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...init });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  return data as T;
}
/** All dates shown in India time, regardless of where the server runs. */
export const fmtDate = (d: string | Date) =>
  new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })
    .replace(/\b(am|pm)\b/i, m => m.toUpperCase());
export const platformLabel = (p: string) =>
  ({ instagram: 'Instagram', whatsapp: 'WhatsApp', x: 'X', linkedin: 'LinkedIn', manual: 'Manual queue', n8n: 'n8n webhook' } as Record<string, string>)[p]
  || p.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
export const statusBadge = (s: string) => ({
  draft: 'bg-amber-100 text-amber-800', approved: 'bg-accent-soft text-accent-dark', scheduled: 'bg-accent-soft text-accent-dark ring-1 ring-accent/30',
  published: 'bg-accent text-white', failed: 'bg-red-100 text-red-800', cancelled: 'bg-ink/10 text-ink/60',
  active: 'bg-accent-soft text-accent-dark', paused: 'bg-amber-100 text-amber-800', archived: 'bg-ink/10 text-ink/60',
  success: 'bg-accent-soft text-accent-dark', partial: 'bg-amber-100 text-amber-800', running: 'bg-accent-soft text-accent-dark',
  manual_ready: 'bg-accent-soft text-accent-dark', retry_scheduled: 'bg-amber-100 text-amber-800',
}[s] || 'bg-ink/10 text-ink/70');
