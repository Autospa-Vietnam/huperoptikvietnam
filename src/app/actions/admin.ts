"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { hashPassword, requireAdmin, requireUser, verifyPassword } from "@/lib/auth";
import { audit } from "@/lib/audit";
import type { ActionState } from "@/components/action-form";

const str = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);
const intOrNull = (fd: FormData, k: string) => {
  const s = str(fd, k);
  if (s === "") return null;
  const n = Number(s.replace(/[.,\s]/g, ""));
  return Number.isFinite(n) ? Math.round(n) : null;
};

// ---------- Đại lý ----------

export async function saveDealerAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const id = str(fd, "id");
  const data = {
    name: str(fd, "name", 120),
    province: str(fd, "province", 60),
    address: str(fd, "address", 200),
    phone: str(fd, "phone", 30),
    mapUrl: str(fd, "mapUrl", 500) || null,
    showOnSite: fd.get("showOnSite") === "on",
    sortOrder: intOrNull(fd, "sortOrder") ?? 0,
  };
  if (!data.name || !data.province || !data.address || !data.phone) return { error: "Nhập đủ tên, tỉnh/thành, địa chỉ, điện thoại." };
  if (data.mapUrl && !data.mapUrl.startsWith("https://")) return { error: "Link bản đồ phải bắt đầu bằng https://" };
  if (id) {
    await db.dealer.update({ where: { id }, data });
    await audit(user, `Sửa thông tin đại lý ${data.name}`);
    revalidatePath(`/quan-tri/dai-ly/${id}`);
    return { ok: "Đã lưu." };
  }
  const last = await db.dealer.findFirst({ where: { code: { startsWith: "DL" } }, orderBy: { code: "desc" } });
  const n = (last ? Number(last.code.slice(2)) || 0 : 0) + 1;
  const d = await db.dealer.create({ data: { ...data, code: "DL" + String(n).padStart(3, "0") } });
  await audit(user, `Thêm đại lý ${d.code} ${d.name}`);
  redirect(`/quan-tri/dai-ly/${d.id}`);
}

export async function saveDealerPermissionAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const id = str(fd, "id");
  const series = await db.filmSeries.findMany({ select: { code: true } });
  const valid = new Set(series.map((s) => s.code));
  const allowedSeries = fd.getAll("series").map(String).filter((c) => valid.has(c));
  const canWarranty = fd.get("canWarranty") === "on";
  const quota = intOrNull(fd, "quota");
  if (quota != null && quota < 0) return { error: "Hạn mức không hợp lệ." };
  if (canWarranty && allowedSeries.length === 0) return { error: "Chọn ít nhất một dòng film được bảo hành." };
  const d = await db.dealer.update({ where: { id }, data: { canWarranty, allowedSeries, quota } });
  await audit(user, `Quyền bảo hành ${d.code}: ${canWarranty ? "BẬT" : "TẮT"} [${allowedSeries.join(", ")}] hạn mức ${quota ?? "không giới hạn"}`);
  revalidatePath(`/quan-tri/dai-ly/${id}`);
  return { ok: "Đã cập nhật quyền bảo hành." };
}

export async function toggleDealerActiveAction(fd: FormData) {
  const user = await requireAdmin();
  const id = str(fd, "id");
  const d = await db.dealer.findUnique({ where: { id } });
  if (!d) return;
  await db.dealer.update({ where: { id }, data: { active: !d.active } });
  if (d.active) await db.session.deleteMany({ where: { user: { dealerId: id } } });
  await audit(user, `${d.active ? "Khoá" : "Mở khoá"} đại lý ${d.code} ${d.name}`);
  revalidatePath(`/quan-tri/dai-ly/${id}`);
}

// ---------- Tài khoản ----------

export async function createUserAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const dealerId = str(fd, "dealerId") || null;
  const role = dealerId ? "DEALER" : str(fd, "role") === "ADMIN" ? "ADMIN" : "STAFF";
  const name = str(fd, "name", 80);
  const email = str(fd, "email", 120).toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!name || !email) return { error: "Nhập tên và tên đăng nhập." };
  if (!/^[a-z0-9._@+-]{3,120}$/.test(email)) return { error: "Tên đăng nhập chỉ gồm chữ thường không dấu, số và . _ @ -" };
  if (password.length < 8) return { error: "Mật khẩu tối thiểu 8 ký tự." };
  if (await db.user.findUnique({ where: { email } })) return { error: "Tên đăng nhập đã tồn tại." };
  await db.user.create({ data: { name, email, role, dealerId, passwordHash: await hashPassword(password) } });
  await audit(admin, `Tạo tài khoản ${email} (${role})`);
  revalidatePath(dealerId ? `/quan-tri/dai-ly/${dealerId}` : "/quan-tri/tai-khoan");
  return { ok: `Đã tạo tài khoản ${email}.` };
}

export async function updateUserAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const id = str(fd, "id");
  const u = await db.user.findUnique({ where: { id } });
  if (!u) return { error: "Không tìm thấy tài khoản." };
  const password = String(fd.get("password") ?? "");
  const active = fd.get("active") === "on";
  if (u.id === admin.id && !active) return { error: "Không thể tự khoá tài khoản của mình." };
  if (password && password.length < 8) return { error: "Mật khẩu tối thiểu 8 ký tự." };
  await db.user.update({ where: { id }, data: { active, ...(password ? { passwordHash: await hashPassword(password) } : {}) } });
  if ((!active || password) && u.id !== admin.id) await db.session.deleteMany({ where: { userId: id } });
  await audit(admin, `Cập nhật tài khoản ${u.email}${password ? " (đặt lại mật khẩu)" : ""}${active ? "" : " (khoá)"}`);
  revalidatePath(u.dealerId ? `/quan-tri/dai-ly/${u.dealerId}` : "/quan-tri/tai-khoan");
  return { ok: "Đã lưu." };
}

export async function changePasswordAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireUser();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("password") ?? "");
  const u = await db.user.findUnique({ where: { id: user.id } });
  if (!u || !(await verifyPassword(current, u.passwordHash))) return { error: "Mật khẩu hiện tại không đúng." };
  if (next.length < 8) return { error: "Mật khẩu mới tối thiểu 8 ký tự." };
  if (next !== String(fd.get("password2") ?? "")) return { error: "Hai mật khẩu không khớp." };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  return { ok: "Đã đổi mật khẩu." };
}

// ---------- Bảng giá & cài đặt ----------

export async function savePricesAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const ops = [];
  for (const [k, v] of fd.entries()) {
    const m = k.match(/^p:(.+):(.+)$/);
    if (m) {
      const price = Math.max(0, Math.round(Number(String(v).replace(/[.,\s]/g, "")) || 0));
      ops.push(db.filmPrice.upsert({ where: { filmId_positionId: { filmId: m[1], positionId: m[2] } }, update: { price }, create: { filmId: m[1], positionId: m[2], price } }));
    }
    const c = k.match(/^cls:(.+)$/);
    if (c) {
      const factor = Math.round(Number(v));
      if (!(factor >= 10 && factor <= 500)) return { error: "Hệ số phân khúc phải từ 10% đến 500%." };
      ops.push(db.vehicleClass.update({ where: { id: c[1] }, data: { factor } }));
    }
  }
  await db.$transaction(ops);
  await audit(user, "Cập nhật bảng giá");
  revalidatePath("/", "layout");
  return { ok: "Đã lưu bảng giá. Website cập nhật ngay." };
}

export async function saveSettingsAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const keys = ["vatRate", "companyName", "companyAddress", "hotline", "email", "quoteValidDays"];
  const vat = Number(str(fd, "vatRate"));
  if (!(vat >= 0 && vat <= 20)) return { error: "Thuế VAT không hợp lệ." };
  await db.$transaction(keys.map((key) => db.appSetting.upsert({ where: { key }, update: { value: str(fd, key, 300) }, create: { key, value: str(fd, key, 300) } })));
  await audit(user, "Cập nhật thông tin công ty / VAT");
  revalidatePath("/", "layout");
  return { ok: "Đã lưu." };
}

// ---------- Sản phẩm ----------

export async function saveSeriesAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const id = str(fd, "id");
  const data = {
    name: str(fd, "name", 80),
    description: str(fd, "description", 1000),
    warrantyYears: intOrNull(fd, "warrantyYears") ?? 0,
    sortOrder: intOrNull(fd, "sortOrder") ?? 0,
    active: fd.get("active") === "on",
  };
  if (!data.name) return { error: "Nhập tên dòng film." };
  if (data.warrantyYears < 1 || data.warrantyYears > 30) return { error: "Số năm bảo hành không hợp lệ." };
  if (id) await db.filmSeries.update({ where: { id }, data });
  else {
    const code = str(fd, "code", 30).toLowerCase();
    if (!/^[a-z0-9_-]{2,30}$/.test(code)) return { error: "Mã dòng film chỉ gồm chữ thường không dấu, số." };
    await db.filmSeries.create({ data: { ...data, code } });
  }
  await audit(user, `Lưu dòng film ${data.name}`);
  revalidatePath("/", "layout");
  return { ok: "Đã lưu." };
}

export async function saveFilmAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const id = str(fd, "id");
  const data = {
    name: str(fd, "name", 80),
    seriesId: str(fd, "seriesId"),
    vlt: intOrNull(fd, "vlt"),
    uv: intOrNull(fd, "uv"),
    tser: intOrNull(fd, "tser"),
    glare: intOrNull(fd, "glare"),
    privacy: intOrNull(fd, "privacy"),
    sortOrder: intOrNull(fd, "sortOrder") ?? 0,
    active: fd.get("active") === "on",
  };
  if (!data.name || !data.seriesId) return { error: "Nhập tên và dòng film." };
  if (id) await db.film.update({ where: { id }, data });
  else {
    const code = str(fd, "code", 20).toUpperCase();
    if (!/^[A-Z0-9_-]{1,20}$/.test(code)) return { error: "Mã film không hợp lệ." };
    if (await db.film.findUnique({ where: { code } })) return { error: "Mã film đã tồn tại." };
    await db.film.create({ data: { ...data, code } });
  }
  await audit(user, `Lưu mã film ${data.name}`);
  revalidatePath("/", "layout");
  return { ok: "Đã lưu." };
}

// ---------- Xe ----------

export async function saveCarModelAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const id = str(fd, "id");
  const brandName = str(fd, "brand", 60);
  const data = {
    name: str(fd, "name", 80),
    classId: str(fd, "classId"),
    yearFrom: intOrNull(fd, "yearFrom") ?? 0,
    yearTo: intOrNull(fd, "yearTo"),
    hasSunroof: fd.get("hasSunroof") === "on",
    active: fd.get("active") === "on",
  };
  if (!data.name || !data.classId) return { error: "Nhập tên dòng xe và phân khúc." };
  if (data.yearFrom < 1980 || data.yearFrom > 2100 || (data.yearTo != null && data.yearTo < data.yearFrom)) return { error: "Năm sản xuất không hợp lệ." };
  try {
    if (id) await db.carModel.update({ where: { id }, data });
    else {
      if (!brandName) return { error: "Nhập hãng xe." };
      const brand = await db.carBrand.upsert({ where: { name: brandName }, update: {}, create: { name: brandName, sortOrder: 99 } });
      await db.carModel.create({ data: { ...data, brandId: brand.id } });
    }
  } catch {
    return { error: "Dòng xe này đã có trong hãng." };
  }
  await audit(user, `Lưu dòng xe ${brandName} ${data.name}`);
  revalidatePath("/quan-tri/xe");
  return { ok: "Đã lưu." };
}
