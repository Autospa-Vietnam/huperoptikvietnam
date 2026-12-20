"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { countUsableUsers, createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import { clearFailures, isLocked, recordFailure } from "@/lib/rate-limit";
import type { ActionState } from "@/components/action-form";

export async function loginAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Nhập tên đăng nhập và mật khẩu." };
  const key = `login:${email}`;
  if (await isLocked(key)) return { error: "Sai quá nhiều lần. Thử lại sau 15 phút." };
  const user = await db.user.findUnique({ where: { email }, include: { dealer: true } });
  if (!user || !user.active || !(await verifyPassword(password, user.passwordHash))) {
    await recordFailure(key);
    return { error: "Tên đăng nhập hoặc mật khẩu không đúng." };
  }
  if (user.role === "DEALER" && (!user.dealer || !user.dealer.active)) return { error: "Đại lý đang bị khoá. Liên hệ nhà phân phối." };
  await clearFailures(key);
  await createSession(user.id);
  redirect("/quan-tri");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

/** Tạo tài khoản quản trị đầu tiên. Chỉ dùng được khi hệ thống chưa có tài khoản nào. */
export async function setupAdminAction(_: ActionState, fd: FormData): Promise<ActionState> {
  if ((await countUsableUsers()) > 0) return { error: "Hệ thống đã có tài khoản. Hãy đăng nhập." };
  const name = String(fd.get("name") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!name || !email) return { error: "Nhập tên và email." };
  if (password.length < 8) return { error: "Mật khẩu tối thiểu 8 ký tự." };
  if (password !== String(fd.get("password2") ?? "")) return { error: "Hai mật khẩu không khớp." };
  await db.user.deleteMany({ where: { NOT: { passwordHash: { startsWith: "$2" } } } });
  const user = await db.user.create({ data: { name, email, role: "ADMIN", passwordHash: await hashPassword(password) } });
  await createSession(user.id);
  redirect("/quan-tri");
}
