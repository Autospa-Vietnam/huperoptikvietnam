import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  // DATABASE_URL, hoặc biến do tích hợp Supabase trên Vercel tự tạo
  const raw = process.env.DATABASE_URL ?? process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_URL;
  const url = new URL(raw ?? "postgresql://localhost/huperoptik");
  const isLocal = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  // Supabase/Neon bắt buộc SSL. Bỏ sslmode khỏi URL để cấu hình SSL rõ ràng ở đây
  // (node-pg coi sslmode=require như verify-full, không khớp chứng chỉ của pooler Supabase).
  url.searchParams.delete("sslmode");
  url.searchParams.delete("pgbouncer");
  const adapter = new PrismaPg({
    connectionString: url.toString(),
    ssl: isLocal ? undefined : { rejectUnauthorized: false },
    max: isLocal ? 10 : 3,
  });
  return new PrismaClient({ adapter });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
