import { z } from 'zod';
import { prisma, ensureDb } from '@/lib/db';
import { verifyPassword, createSession } from '@/lib/auth';
import { ok, err } from '@/lib/api';
const Body = z.object({ email: z.string().email(), password: z.string().min(1) });
export async function POST(req: Request) {
  await ensureDb();
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err('Enter a valid email and password.');
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) return err('Invalid email or password.', 401);
  await createSession(user.id);
  return ok({ user: { id: user.id, name: user.name, email: user.email } });
}
