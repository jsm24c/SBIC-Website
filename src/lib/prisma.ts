import { PrismaClient } from "@prisma/client";

// In dev, Next.js hot-reloads modules, which would create a new PrismaClient
// (and a new DB connection pool) on every save. Stashing the client on
// `globalThis` — which survives hot reloads — keeps it a singleton.
// `as unknown as` is a two-step cast: TS won't let us pretend `globalThis`
// has a `prisma` property directly, so we go through `unknown` first.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
