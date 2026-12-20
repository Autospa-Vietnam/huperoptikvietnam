import "server-only";
import { z } from "zod";
import { db } from "@/lib/db";
import { classPrice } from "@/lib/pricing";

const schema = z.object({
  modelId: z.string().min(1, "Chọn hãng và dòng xe."),
  year: z.number({ message: "Chọn đời xe." }).int(),
  items: z.array(z.object({ positionId: z.string(), filmId: z.string() })).min(1, "Chọn ít nhất một vị trí và mã film."),
});

export type ResolvedItem = {
  positionId: string;
  position: string;
  positionOrder: number;
  filmId: string;
  filmCode: string;
  filmName: string;
  seriesCode: string;
  warrantyYears: number;
  price: number;
};

/** Đọc ô "picker" của form, kiểm tra lại với database và tính giá phía server. Ném lỗi tiếng Việt nếu sai. */
export async function resolvePicker(raw: FormDataEntryValue | null) {
  let json: unknown;
  try {
    json = JSON.parse(String(raw ?? ""));
  } catch {
    throw new Error("Dữ liệu chọn xe không hợp lệ.");
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Dữ liệu chọn xe không hợp lệ.");
  const v = parsed.data;
  const model = await db.carModel.findUnique({ where: { id: v.modelId }, include: { brand: true, class: true } });
  if (!model) throw new Error("Không tìm thấy dòng xe.");
  const maxYear = model.yearTo ?? new Date().getFullYear() + 1;
  if (v.year < model.yearFrom || v.year > maxYear) throw new Error("Đời xe không hợp lệ.");
  const positionIds = [...new Set(v.items.map((i) => i.positionId))];
  if (positionIds.length !== v.items.length) throw new Error("Mỗi vị trí chỉ chọn một mã film.");
  const prices = await db.filmPrice.findMany({
    where: { OR: v.items.map((i) => ({ filmId: i.filmId, positionId: i.positionId })) },
    include: { film: { include: { series: true } }, position: true },
  });
  const items: ResolvedItem[] = v.items.map((i) => {
    const p = prices.find((x) => x.filmId === i.filmId && x.positionId === i.positionId);
    if (!p || p.price <= 0 || !p.film.active || !p.film.series.active) throw new Error("Có mã film không áp dụng cho vị trí đã chọn.");
    return {
      positionId: p.positionId,
      position: p.position.name,
      positionOrder: p.position.sortOrder,
      filmId: p.filmId,
      filmCode: p.film.code,
      filmName: p.film.name,
      seriesCode: p.film.series.code,
      warrantyYears: p.film.series.warrantyYears,
      price: classPrice(p.price, model.class.factor),
    };
  });
  items.sort((a, b) => a.positionOrder - b.positionOrder);
  return {
    brand: model.brand.name,
    model: model.name,
    year: v.year,
    className: model.class.name,
    items,
    total: items.reduce((t, i) => t + i.price, 0),
  };
}
