import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createClient() {
  // On Vercel, prefer the pooled URL from the Prisma Postgres integration: many short-lived serverless
  // instances share the pooler instead of each holding direct connections. Migrations (prisma.config.ts)
  // keep using the direct DATABASE_URL.
  const connectionString = (process.env.VERCEL && process.env.DATABASE_URL_POOLED) || process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString,
      // remote databases close idle connections: close ours first (and keep live ones alive), so a
      // query never lands on a connection the server already dropped
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
      keepAlive: true,
      max: process.env.VERCEL ? 3 : 10,
    }),
  });
}

// One client per process, reused across hot reloads in development
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function getClient(): PrismaClient {
  if (!globalForPrisma.prisma) globalForPrisma.prisma = createClient();
  return globalForPrisma.prisma;
}

/**
 * Created lazily on first use, so importing this module never needs DATABASE_URL.
 * (`next build` imports route modules to collect their config, and the Docker build
 * has no database or .env.)
 */
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
