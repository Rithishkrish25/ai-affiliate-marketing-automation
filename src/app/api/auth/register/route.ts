import { z } from 'zod';
import { prisma, ensureDb } from '@/lib/db';
import { hashPassword, createSession } from '@/lib/auth';
import { ok, err } from '@/lib/api';
const Body = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8) });
export async function POST(req: Request) {
  await ensureDb();
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err('Enter your name, a valid email and a password of at least 8 characters.');
  const { name, password } = parsed.data; const email = parsed.data.email.toLowerCase();
  if (await prisma.user.findUnique({ where: { email } })) return err('An account with this email already exists. Please log in.', 409);
  const user = await prisma.user.create({ data: { name, email, passwordHash: await hashPassword(password) } });
  await prisma.settings.create({ data: { userId: user.id } });
  await createSession(user.id);
  return ok({ user: { id: user.id, name: user.name, email: user.email } }, 201);
}
