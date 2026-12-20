import "server-only";
import { db } from "@/lib/db";

const WINDOW_MS = 15 * 60_000;
const MAX_FAILS = 5;

/** true nếu đã sai quá 5 lần trong 15 phút. */
export async function isLocked(key: string) {
  const n = await db.loginFailure.count({ where: { key, createdAt: { gte: new Date(Date.now() - WINDOW_MS) } } });
  return n >= MAX_FAILS;
}

export async function recordFailure(key: string) {
  await db.loginFailure.create({ data: { key } });
  // dọn bản ghi cũ
  await db.loginFailure.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 24 * 3600_000) } } });
}

export async function clearFailures(key: string) {
  await db.loginFailure.deleteMany({ where: { key } });
}
