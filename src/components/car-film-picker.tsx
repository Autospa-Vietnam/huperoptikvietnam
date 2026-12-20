"use client";

import { useMemo, useState } from "react";
import type { Catalog } from "@/lib/catalog";
import { classPrice } from "@/lib/pricing";
import { formatVND } from "@/lib/format";

export type PickerValue = {
  modelId: string;
  year: number | null;
  items: { positionId: string; filmId: string }[];
};

type Props = {
  catalog: Catalog;
  /** Chỉ cho chọn các dòng film này (đại lý chỉ kích hoạt dòng được cấp quyền). Bỏ trống = tất cả. */
  allowedSeries?: string[];
  showPrices?: boolean;
  presets?: boolean;
  onChange?: (v: PickerValue & { total: number }) => void;
};

/** Chọn hãng → dòng xe → đời xe, rồi mã film cho từng vị trí kính. Gửi kèm form qua ô ẩn "picker". */
export function CarFilmPicker({ catalog, allowedSeries, showPrices = true, presets = false, onChange }: Props) {
  const [brandId, setBrandId] = useState("");
  const [modelId, setModelId] = useState("");
  const [year, setYear] = useState<number | null>(null);
  const [sel, setSel] = useState<Record<string, string>>({}); // positionId -> filmId ("" = bật nhưng chưa chọn)

  const brand = catalog.brands.find((b) => b.id === brandId);
  const model = brand?.models.find((m) => m.id === modelId);
  const cls = catalog.classes.find((c) => c.id === model?.classId);
  const thisYear = new Date().getFullYear() + 1;
  const years = model ? Array.from({ length: (model.yearTo ?? thisYear) - model.yearFrom + 1 }, (_, i) => (model.yearTo ?? thisYear) - i) : [];

  const filmsBySeries = useMemo(
    () =>
      catalog.series
        .filter((s) => !allowedSeries || allowedSeries.includes(s.code))
        .map((s) => ({ s, films: catalog.films.filter((f) => f.seriesId === s.id) })),
    [catalog, allowedSeries],
  );
  const price = (filmId: string, posId: string) => (cls ? classPrice(catalog.prices[filmId]?.[posId] ?? 0, cls.factor) : 0);

  const items = Object.entries(sel).filter(([, f]) => f).map(([positionId, filmId]) => ({ positionId, filmId }));
  const total = items.reduce((t, i) => t + price(i.filmId, i.positionId), 0);
  const value: PickerValue = { modelId, year, items };

  function emit(next: Partial<{ modelId: string; year: number | null; sel: Record<string, string> }>) {
    if (!onChange) return;
    const m = next.modelId ?? modelId;
    const y = next.year !== undefined ? next.year : year;
    const s = next.sel ?? sel;
    const its = Object.entries(s).filter(([, f]) => f).map(([positionId, filmId]) => ({ positionId, filmId }));
    const mdl = catalog.brands.flatMap((b) => b.models).find((x) => x.id === m);
    const c = catalog.classes.find((x) => x.id === mdl?.classId);
    const t = its.reduce((a, i) => a + (c ? classPrice(catalog.prices[i.filmId]?.[i.positionId] ?? 0, c.factor) : 0), 0);
    onChange({ modelId: m, year: y, items: its, total: t });
  }
  function updateSel(s: Record<string, string>) {
    setSel(s);
    emit({ sel: s });
  }
  function applyPreset(map: Record<string, string>) {
    const s: Record<string, string> = {};
    for (const p of catalog.positions) {
      if (p.code === "noc" && !model?.hasSunroof) continue;
      const film = catalog.films.find((f) => f.code === map[p.code]);
      if (film && (catalog.prices[film.id]?.[p.id] ?? 0) > 0) s[p.id] = film.id;
    }
    updateSel(s);
  }

  return (
    <div className="space-y-4">
      <input type="hidden" name="picker" value={JSON.stringify(value)} />
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="label">Hãng xe</label>
          <select className="input" value={brandId} onChange={(e) => { setBrandId(e.target.value); setModelId(""); setYear(null); emit({ modelId: "", year: null }); }}>
            <option value="">— Chọn hãng —</option>
            {catalog.brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Dòng xe</label>
          <select className="input" value={modelId} disabled={!brand} onChange={(e) => { setModelId(e.target.value); setYear(null); emit({ modelId: e.target.value, year: null }); }}>
            <option value="">— Chọn dòng xe —</option>
            {brand?.models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Đời xe (năm)</label>
          <select className="input" value={year ?? ""} disabled={!model} onChange={(e) => { const y = e.target.value ? Number(e.target.value) : null; setYear(y); emit({ year: y }); }}>
            <option value="">— Chọn đời —</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>
      {cls && <p className="text-sm text-slate-500">Phân khúc: {cls.name}{model?.hasSunroof ? " · có tuỳ chọn cửa sổ trời" : ""}</p>}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="table">
          <thead>
            <tr><th>Vị trí</th><th>Mã film</th>{showPrices && <th className="text-right">Đơn giá (gồm VAT)</th>}</tr>
          </thead>
          <tbody>
            {catalog.positions.map((p) => {
              const on = p.id in sel;
              const filmId = sel[p.id] ?? "";
              const film = catalog.films.find((f) => f.id === filmId);
              const warn =
                p.code === "kinh_lai" && film?.vlt != null && film.vlt < 70
                  ? "Lưu ý: kính lái cần độ truyền sáng ≥ 70%."
                  : p.code === "noc" && on && model && !model.hasSunroof
                    ? "Dòng xe này thường không có cửa sổ trời."
                    : "";
              return (
                <tr key={p.id}>
                  <td>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={(e) => {
                          const s = { ...sel };
                          if (e.target.checked) s[p.id] = "";
                          else delete s[p.id];
                          updateSel(s);
                        }}
                      />
                      {p.name}
                    </label>
                  </td>
                  <td>
                    <select className="input min-w-36 sm:min-w-52" disabled={!on} value={filmId} onChange={(e) => updateSel({ ...sel, [p.id]: e.target.value })}>
                      <option value="">— Mã film —</option>
                      {filmsBySeries.map(({ s, films }) => (
                        <optgroup key={s.id} label={s.name}>
                          {films
                            .filter((f) => (catalog.prices[f.id]?.[p.id] ?? 0) > 0)
                            .map((f) => <option key={f.id} value={f.id}>{f.name}{f.vlt != null ? ` (VLT ${f.vlt}%)` : ""}</option>)}
                        </optgroup>
                      ))}
                    </select>
                    {warn && <div className="mt-1 text-xs text-amber-700">{warn}</div>}
                  </td>
                  {showPrices && (
                    <td className="text-right whitespace-nowrap tabular-nums">{on && filmId ? (cls ? formatVND(price(filmId, p.id)) : "Chọn xe") : "—"}</td>
                  )}
                </tr>
              );
            })}
          </tbody>
          {showPrices && (
            <tfoot>
              <tr>
                <td colSpan={2} className="text-right text-base font-bold text-red-600">TỔNG CỘNG (đã gồm VAT)</td>
                <td className="text-right text-base font-bold whitespace-nowrap text-red-600 tabular-nums">{total ? formatVND(total) : "—"}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {presets && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-500">Gói nhanh:</span>
          <button type="button" className="btn-secondary !py-1" onClick={() => applyPreset({ kinh_lai: "C70", suon_truoc: "C30", suon_sau: "C30", kinh_hau: "C30", noc: "C30" })}>Full Ceramic</button>
          <button type="button" className="btn-secondary !py-1" onClick={() => applyPreset({ kinh_lai: "SS", suon_truoc: "SD", suon_sau: "SD", kinh_hau: "SD", noc: "SD" })}>Select</button>
          <button type="button" className="btn-secondary !py-1" onClick={() => applyPreset({ kinh_lai: "K70", suon_truoc: "F20", suon_sau: "F20", kinh_hau: "F20", noc: "F20" })}>Tiết kiệm (Klar + Fusion)</button>
        </div>
      )}
    </div>
  );
}
