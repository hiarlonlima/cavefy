// Prisma client singleton
// Run `npx prisma generate` after setting up DATABASE_URL to enable this

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let prisma: any;

try {
  // Dynamic import to avoid build errors when Prisma client isn't generated yet
  const { PrismaClient } = require("@/generated/prisma");

  const globalForPrisma = globalThis as unknown as {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    prisma: any | undefined;
  };

  prisma = globalForPrisma.prisma ?? new PrismaClient();

  if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
} catch {
  // Prisma client not generated yet - this is fine during development without a DB
  prisma = null;
}

export { prisma };
