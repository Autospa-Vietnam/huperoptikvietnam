// Tính giá (dùng được cả server và client)

/** Đơn giá theo phân khúc: giá chuẩn × hệ số %, làm tròn 50.000đ. 0 = không áp dụng. */
export function classPrice(basePrice: number, factorPct: number): number {
  if (!basePrice) return 0;
  return Math.round((basePrice * factorPct) / 100 / 50_000) * 50_000;
}

/** Tách tiền đã gồm VAT thành chưa VAT + VAT. */
export function splitVat(totalInclVat: number, vatRatePct: number) {
  const net = Math.round(totalInclVat / (1 + vatRatePct / 100));
  return { net, vat: totalInclVat - net };
}
