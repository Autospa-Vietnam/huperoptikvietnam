import "server-only";
import { db } from "@/lib/db";
import type { CurrentUser } from "@/lib/auth";

export async function audit(user: CurrentUser | string, action: string) {
  const actor = typeof user === "string" ? user : `${user.name} (${user.email})`;
  await db.auditLog.create({ data: { actor, action } }).catch((e) => console.error("audit", e));
}
