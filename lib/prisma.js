import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Prisma "client" engine (no Rust binary) + node-postgres driver adapter.
// Works with Neon (pooled URL) on Vercel.
function cleanConnectionString(url) {
  if (!url) return url;
  try {
    const u = new URL(url);
    // Prisma-only params, the pg driver does not understand them
    u.searchParams.delete("pgbouncer");
    u.searchParams.delete("connect_timeout");
    // Neon gives sslmode=require. The pg driver already treats it as verify-full,
    // but prints a security warning. Saying verify-full explicitly = same behaviour, no warning.
    const mode = u.searchParams.get("sslmode");
    if (mode === "require" || mode === "prefer" || mode === "verify-ca") {
      u.searchParams.set("sslmode", "verify-full");
    }
    return u.toString();
  } catch {
    return url;
  }
}

function createPrismaClient() {
  const adapter = new PrismaPg({
    connectionString: cleanConnectionString(process.env.DATABASE_URL),
    max: 5,
  });
  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
