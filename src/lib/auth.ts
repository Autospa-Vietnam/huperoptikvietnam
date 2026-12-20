import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import type { Role } from "@/generated/prisma/enums";

export const SESSION_COOKIE = "ho_session";
const SESSION_DAYS = 30;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  if (!hash.startsWith("$2")) return false;
  return bcrypt.compare(password, hash);
}

/** Số tài khoản đăng nhập được (mật khẩu đã mã hoá bcrypt). */
export async function countUsableUsers() {
  return db.user.count({ where: { active: true, passwordHash: { startsWith: "$2" } } });
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.session.create({ data: { id: hashToken(token), userId, expiresAt } });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { id: hashToken(token) } });
  jar.delete(SESSION_COOKIE);
}

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  dealerId: string | null;
  dealerName: string | null;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { id: hashToken(token) },
    include: { user: { include: { dealer: true } } },
  });
  if (!session || session.expiresAt < new Date() || !session.user.active) return null;
  const u = session.user;
  // Đại lý bị khoá thì tài khoản của đại lý cũng không dùng được
  if (u.role === "DEALER" && (!u.dealer || !u.dealer.active)) return null;
  return { id: u.id, name: u.name, email: u.email, role: u.role, dealerId: u.dealerId, dealerName: u.dealer?.name ?? null };
}

export const ALL_ROLES: Role[] = ["ADMIN", "STAFF", "DEALER"];
export const OFFICE_ROLES: Role[] = ["ADMIN", "STAFF"];

/** Bắt buộc đăng nhập với một trong các vai trò. Mặc định: mọi vai trò. */
export async function requireUser(roles: Role[] = ALL_ROLES): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!roles.includes(user.role)) redirect("/quan-tri?error=forbidden");
  return user;
}

export const requireAdmin = () => requireUser(["ADMIN"]);
