import { requireUser } from '@/lib/auth';
import { ok, err } from '@/lib/api';
export async function GET() { const u = await requireUser(); return u ? ok({ user: u }) : err('Not logged in.', 401); }
