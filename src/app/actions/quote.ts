"use server";

import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { resolvePicker } from "@/lib/picker";
import { normalizePhone } from "@/lib/format";
import { isLocked, recordFailure } from "@/lib/rate-limit";
import { headers } from "next/headers";
import type { ActionState } from "@/components/action-form";

/** Khách gửi yêu cầu báo giá từ website. Giá luôn tính lại phía server. */
export async function submitQuoteAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const name = String(fd.get("name") ?? "").trim().slice(0, 80);
  const phone = normalizePhone(String(fd.get("phone") ?? ""));
  const dealerId = String(fd.get("dealerId") ?? "") || null;
  const note = String(fd.get("note") ?? "").trim().slice(0, 500) || null;
  if (!name) return { error: "Vui lòng nhập họ tên." };
  if (!/^0\d{9,10}$/.test(phone)) return { error: "Số điện thoại không hợp lệ." };

  // Chống spam: tối đa 5 yêu cầu / 15 phút cho mỗi địa chỉ IP
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const key = `quote:${ip}`;
  if (await isLocked(key)) return { error: "Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ít phút." };

  let q;
  try {
    q = await resolvePicker(fd.get("picker"));
  } catch (e) {
    return { error: (e as Error).message };
  }
  if (dealerId) {
    const d = await db.dealer.findFirst({ where: { id: dealerId, active: true } });
    if (!d) return { error: "Đại lý không hợp lệ." };
  }
  const created = await db.quoteRequest.create({
    data: {
      code: "BG" + randomBytes(4).toString("hex").toUpperCase(),
      name,
      phone,
      dealerId,
      note,
      carBrand: q.brand,
      carModel: q.model,
      carYear: q.year,
      className: q.className,
      total: q.total,
      items: q.items.map((i) => ({ position: i.position, filmCode: i.filmCode, filmName: i.filmName, warrantyYears: i.warrantyYears, price: i.price })),
    },
  });
  await recordFailure(key);
  redirect(`/bao-gia/${created.id}`);
}
