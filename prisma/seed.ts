import { prisma } from '../src/lib/db';
import { seedDemoIfEmpty, DEMO_EMAIL, DEMO_PASSWORD } from '../src/lib/seed';
seedDemoIfEmpty(prisma)
  .then(r => console.log(r.seeded ? `Seeded demo user ${DEMO_EMAIL} / ${DEMO_PASSWORD}` : 'Database already has users; seed skipped (idempotent).'))
  .finally(() => prisma.$disconnect());
