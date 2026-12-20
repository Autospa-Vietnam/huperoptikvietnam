import "server-only";
import { db } from "@/lib/db";

/** Dữ liệu dùng cho bảng giá / báo giá / kích hoạt bảo hành (gọn, truyền được sang client). */
export async function getCatalog() {
  const [series, films, positions, classes, brands, prices] = await Promise.all([
    db.filmSeries.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    db.film.findMany({ where: { active: true, series: { active: true } }, orderBy: { sortOrder: "asc" } }),
    db.position.findMany({ orderBy: { sortOrder: "asc" } }),
    db.vehicleClass.findMany({ orderBy: { sortOrder: "asc" } }),
    db.carBrand.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { models: { where: { active: true }, orderBy: { name: "asc" } } } }),
    db.filmPrice.findMany(),
  ]);
  const priceMap: Record<string, Record<string, number>> = {};
  for (const p of prices) (priceMap[p.filmId] ??= {})[p.positionId] = p.price;
  const seriesById = Object.fromEntries(series.map((s) => [s.id, s]));
  return {
    series: series.map((s) => ({ id: s.id, code: s.code, name: s.name, warrantyYears: s.warrantyYears })),
    films: films.map((f) => ({ id: f.id, code: f.code, name: f.name, seriesId: f.seriesId, seriesCode: seriesById[f.seriesId]?.code ?? "", vlt: f.vlt })),
    positions: positions.map((p) => ({ id: p.id, code: p.code, name: p.name, shortName: p.shortName })),
    classes: classes.map((c) => ({ id: c.id, code: c.code, name: c.name, factor: c.factor })),
    brands: brands
      .filter((b) => b.models.length > 0)
      .map((b) => ({ id: b.id, name: b.name, models: b.models.map((m) => ({ id: m.id, name: m.name, classId: m.classId, yearFrom: m.yearFrom, yearTo: m.yearTo, hasSunroof: m.hasSunroof })) })),
    prices: priceMap,
  };
}

export type Catalog = Awaited<ReturnType<typeof getCatalog>>;
