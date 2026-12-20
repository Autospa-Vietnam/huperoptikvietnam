"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { OFFICE_ROLES, requireUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { resolvePicker } from "@/lib/picker";
import { newWarrantyCode } from "@/lib/warranty";
import { addMonths, normalizePhone, normalizePlate, normalizeVin } from "@/lib/format";
import type { ActionState } from "@/components/action-form";

/** Kích hoạt bảo hành điện tử. Đại lý chỉ kích hoạt được dòng film đã được cấp quyền và trong hạn mức. */
export async function activateWarrantyAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireUser();
  const dealerId = user.role === "DEALER" ? user.dealerId! : String(fd.get("dealerId") ?? "");
  const dealer = await db.dealer.findUnique({ where: { id: dealerId } });
  if (!dealer || !dealer.active) return { error: "Chọn đại lý thi công hợp lệ." };

  const customerName = String(fd.get("customerName") ?? "").trim().slice(0, 80);
  const phone = normalizePhone(String(fd.get("phone") ?? ""));
  const email = String(fd.get("email") ?? "").trim().slice(0, 120) || null;
  const plate = normalizePlate(String(fd.get("plate") ?? ""));
  const vin = normalizeVin(String(fd.get("vin") ?? "")).slice(0, 20) || null;
  const color = String(fd.get("color") ?? "").trim().slice(0, 30) || null;
  const note = String(fd.get("note") ?? "").trim().slice(0, 500) || null;
  const installRaw = String(fd.get("installDate") ?? "");
  const installDate = new Date(installRaw + "T00:00:00+07:00");
  if (!customerName) return { error: "Nhập họ tên chủ xe." };
  if (!/^0\d{9,10}$/.test(phone)) return { error: "Số điện thoại không hợp lệ." };
  if (plate.length < 6) return { error: "Biển số không hợp lệ." };
  if (isNaN(installDate.getTime()) || installDate.getTime() > Date.now() + 86_400_000) return { error: "Ngày thi công không hợp lệ." };
  if (installDate.getTime() < Date.now() - 60 * 86_400_000 && user.role === "DEALER") return { error: "Chỉ kích hoạt được trong vòng 60 ngày sau thi công. Liên hệ nhà phân phối." };

  let car;
  try {
    car = await resolvePicker(fd.get("picker"));
  } catch (e) {
    return { error: (e as Error).message };
  }

  if (user.role === "DEALER") {
    if (!dealer.canWarranty) return { error: "Đại lý chưa được cấp quyền kích hoạt bảo hành." };
    const denied = car.items.find((i) => !dealer.allowedSeries.includes(i.seriesCode));
    if (denied) return { error: `Đại lý chưa được cấp quyền bảo hành mã film ${denied.filmName}.` };
    if (dealer.quota != null) {
      const used = await db.warranty.count({ where: { dealerId: dealer.id, status: "ACTIVE" } });
      if (used >= dealer.quota) return { error: "Đã hết hạn mức kích hoạt bảo hành. Liên hệ nhà phân phối để nâng hạn mức." };
    }
  }

  // Một xe (biển số / VIN) không có 2 bảo hành còn hiệu lực cho cùng một vị trí
  const existing = await db.warranty.findMany({
    where: { status: "ACTIVE", OR: [{ plate }, ...(vin ? [{ vin }] : [])] },
    include: { items: true },
  });
  const posNames = new Set(car.items.map((i) => i.position));
  const clash = existing.find((w) => w.items.some((i) => posNames.has(i.position) && i.expiresAt > new Date()));
  if (clash) return { error: `Xe này đã có bảo hành ${clash.code} còn hiệu lực cho cùng vị trí. Liên hệ nhà phân phối nếu cần thay film.` };

  const code = await newWarrantyCode();
  const w = await db.warranty.create({
    data: {
      code,
      dealerId: dealer.id,
      createdById: user.id,
      customerName,
      phone,
      email,
      plate,
      vin,
      color,
      note,
      carBrand: car.brand,
      carModel: car.model,
      carYear: car.year,
      installDate,
      items: {
        create: car.items.map((i, k) => ({
          position: i.position,
          filmCode: i.filmCode,
          filmName: i.filmName,
          seriesCode: i.seriesCode,
          years: i.warrantyYears,
          expiresAt: addMonths(installDate, i.warrantyYears * 12),
          sortOrder: k,
        })),
      },
    },
  });
  await audit(user, `Kích hoạt bảo hành ${code} – ${plate} – ${dealer.name}`);
  redirect(`/quan-tri/bao-hanh/${w.id}?moi=1`);
}

export async function revokeWarrantyAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireUser(OFFICE_ROLES);
  const id = String(fd.get("id") ?? "");
  const reason = String(fd.get("reason") ?? "").trim().slice(0, 200);
  if (!reason) return { error: "Nhập lý do huỷ." };
  const w = await db.warranty.findUnique({ where: { id } });
  if (!w || w.status !== "ACTIVE") return { error: "Bảo hành không còn hiệu lực." };
  await db.warranty.update({ where: { id }, data: { status: "REVOKED", revokeReason: reason, revokedAt: new Date() } });
  await audit(user, `Huỷ bảo hành ${w.code}: ${reason}`);
  revalidatePath(`/quan-tri/bao-hanh/${id}`);
  return { ok: "Đã huỷ bảo hành." };
}

export async function updateQuoteStatusAction(fd: FormData) {
  const user = await requireUser();
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "");
  if (!["NEW", "CONTACTED", "DONE", "CANCELLED"].includes(status)) return;
  const q = await db.quoteRequest.findUnique({ where: { id } });
  if (!q) return;
  if (user.role === "DEALER" && q.dealerId !== user.dealerId) return;
  await db.quoteRequest.update({ where: { id }, data: { status: status as "NEW" | "CONTACTED" | "DONE" | "CANCELLED" } });
  revalidatePath("/quan-tri/bao-gia");
}
