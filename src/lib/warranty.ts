import "server-only";
import { db } from "@/lib/db";
import { normalizePhone, normalizePlate, normalizeVin } from "@/lib/format";
import type { Prisma } from "@/generated/prisma/client";

export const warrantyInclude = {
  dealer: true,
  createdBy: { select: { name: true } },
  items: { orderBy: { sortOrder: "asc" } },
} satisfies Prisma.WarrantyInclude;

export type WarrantyFull = Prisma.WarrantyGetPayload<{ include: typeof warrantyInclude }>;

/** Điều kiện tìm theo mã bảo hành, biển số, VIN hoặc SĐT. */
export function warrantySearch(q: string): Prisma.WarrantyWhereInput | null {
  const s = q.trim();
  if (!s) return null;
  const or: Prisma.WarrantyWhereInput[] = [{ code: s.toUpperCase() }];
  const plate = normalizePlate(s);
  if (plate.length >= 5) or.push({ plate });
  const vin = normalizeVin(s);
  if (vin.length >= 6) or.push({ vin });
  const phone = normalizePhone(s);
  if (/^0\d{8,10}$/.test(phone)) or.push({ phone });
  return { OR: or };
}

export async function findWarranties(q: string, extra: Prisma.WarrantyWhereInput = {}) {
  const where = warrantySearch(q);
  if (!where) return [];
  return db.warranty.findMany({ where: { AND: [where, extra] }, include: warrantyInclude, orderBy: { createdAt: "desc" }, take: 50 });
}

/** Mã bảo hành dạng HO26-AB12CD (bỏ các ký tự dễ nhầm 0/O, 1/I). */
export async function newWarrantyCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const yy = String(new Date().getFullYear()).slice(2);
  for (;;) {
    const rand = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => alphabet[b % alphabet.length]).join("");
    const code = `HO${yy}-${rand}`;
    if (!(await db.warranty.findUnique({ where: { code } }))) return code;
  }
}

export function maskName(n: string) {
  const p = n.trim().split(/\s+/);
  return p.length > 1 ? p.slice(0, -1).map((x) => x[0] + ".").join(" ") + " " + p[p.length - 1] : n;
}

export function maskPhone(p: string) {
  return p.length > 6 ? p.slice(0, 3) + "****" + p.slice(-3) : p;
}
