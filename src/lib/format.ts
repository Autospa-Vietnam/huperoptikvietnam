// Tiện ích định dạng dùng chung (chạy được cả server và client)

/** Chuẩn hoá biển số: in hoa, bỏ khoảng trắng, dấu chấm, gạch ngang. "51G-123.45" -> "51G12345" */
export function normalizePlate(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Hiển thị biển số dễ đọc: "51G12345" -> "51G-123.45" (chỉ áp dụng mẫu phổ biến) */
export function displayPlate(plate: string): string {
  const m = plate.match(/^(\d{2}[A-Z]{1,2}\d?)(\d{3})(\d{2})$/);
  if (m) return `${m[1]}-${m[2]}.${m[3]}`;
  const m4 = plate.match(/^(\d{2}[A-Z]{1,2}\d?)(\d{4})$/);
  if (m4) return `${m4[1]}-${m4[2]}`;
  return plate;
}

export function normalizeVin(input: string): string {
  return input.toUpperCase().replace(/\s/g, "");
}

export function normalizePhone(input: string): string {
  let p = input.replace(/[^\d+]/g, "");
  if (p.startsWith("+84")) p = "0" + p.slice(3);
  else if (p.startsWith("84") && p.length === 11) p = "0" + p.slice(2);
  return p;
}

const vnd = new Intl.NumberFormat("vi-VN");
export function formatVND(amount: number | null | undefined): string {
  if (amount == null) return "—";
  return `${vnd.format(amount)}đ`;
}

/** Đọc số tiền người dùng gõ: "25.000.000", "25,000,000", "25tr" */
export function parseVND(input: string): number | null {
  const s = input.trim().toLowerCase();
  if (!s) return null;
  const tr = s.match(/^(\d+(?:[.,]\d+)?)\s*(tr|triệu|trieu)$/);
  if (tr) return Math.round(parseFloat(tr[1].replace(",", ".")) * 1_000_000);
  const k = s.match(/^(\d+(?:[.,]\d+)?)\s*(k|nghìn|nghin|ngàn)$/);
  if (k) return Math.round(parseFloat(k[1].replace(",", ".")) * 1_000);
  const digits = s.replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : null;
}

const TZ = "Asia/Ho_Chi_Minh";
export function formatDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("vi-VN", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" });
}
export function formatDateTime(d: Date | string | null | undefined): string {
  if (!d) return "—";
  return new Date(d).toLocaleString("vi-VN", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  const day = d.getDate();
  d.setMonth(d.getMonth() + months);
  // Tránh nhảy tháng khi ngày 31 -> tháng có 30 ngày
  if (d.getDate() < day) d.setDate(0);
  return d;
}

export function daysBetween(a: Date, b: Date): number {
  return Math.ceil((b.getTime() - a.getTime()) / 86_400_000);
}

export function quantityLabel(total: number | null, used: number): string {
  if (total == null) return `Không giới hạn (đã dùng ${used})`;
  return `${Math.max(total - used, 0)}/${total} còn lại`;
}

/** Ngày hôm nay theo giờ Việt Nam, dạng "YYYY-MM-DD". */
export function vnToday(): string {
  return new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
}

/** Thời điểm cách đây n ngày. */
export function daysAgo(n: number): Date {
  return new Date(Date.now() - n * 86_400_000);
}
