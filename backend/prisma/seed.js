import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { resetAndSeedDatabase } from './seedData.js';

const prisma = new PrismaClient();

resetAndSeedDatabase(prisma)
  .then(() => {
    console.log('IPMS Neon PostgreSQL database seeded successfully.');
  })
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
