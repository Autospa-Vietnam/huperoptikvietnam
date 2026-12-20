import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { saveFilmAction, saveSeriesAction } from "@/app/actions/admin";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { PageHeader } from "@/components/ui";

type S = { id: string; code: string; name: string; description: string; warrantyYears: number; sortOrder: number; active: boolean };
type F = { id: string; code: string; name: string; seriesId: string; vlt: number | null; uv: number | null; tser: number | null; glare: number | null; privacy: number | null; sortOrder: number; active: boolean };

export default async function ProductsAdminPage() {
  await requireAdmin();
  const series = await db.filmSeries.findMany({ orderBy: { sortOrder: "asc" }, include: { films: { orderBy: { sortOrder: "asc" } } } });
  return (
    <div className="space-y-6">
      <PageHeader title="Sản phẩm film" subtitle="Dòng film quyết định thời hạn bảo hành. Thêm mã film mới rồi vào Bảng giá để nhập giá." />
      {series.map((s) => (
        <div key={s.id} className="card space-y-3">
          <SeriesForm s={s} />
          <div className="space-y-2 border-t border-slate-100 pt-3">
            {s.films.map((f) => <FilmForm key={f.id} f={f} series={series} />)}
            <FilmForm series={series} seriesId={s.id} />
          </div>
        </div>
      ))}
      <div className="card">
        <h2 className="mb-2 font-semibold">Thêm dòng film</h2>
        <SeriesForm />
      </div>
    </div>
  );
}

function SeriesForm({ s }: { s?: S }) {
  return (
    <ActionForm action={saveSeriesAction} className="grid gap-2 sm:grid-cols-6">
      <input type="hidden" name="id" value={s?.id ?? ""} />
      {!s && <div><label className="label">Mã (vd: ceramic)</label><input className="input" name="code" required /></div>}
      <div className="sm:col-span-2"><label className="label">Tên dòng film</label><input className="input font-semibold" name="name" defaultValue={s?.name} required /></div>
      <div><label className="label">Bảo hành (năm)</label><input className="input" type="number" name="warrantyYears" defaultValue={s?.warrantyYears ?? 10} min={1} max={30} /></div>
      <div><label className="label">Thứ tự</label><input className="input" type="number" name="sortOrder" defaultValue={s?.sortOrder ?? 0} /></div>
      <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" name="active" defaultChecked={s?.active ?? true} /> Đang bán</label>
      <div className="sm:col-span-6"><label className="label">Mô tả</label><textarea className="input" rows={2} name="description" defaultValue={s?.description} /></div>
      <div><SubmitButton className="btn-secondary">{s ? "Lưu dòng film" : "Thêm"}</SubmitButton></div>
    </ActionForm>
  );
}

function FilmForm({ f, series, seriesId }: { f?: F; series: S[]; seriesId?: string }) {
  const num = (name: string, label: string, v: number | null | undefined) => (
    <div><label className="label text-xs">{label}</label><input className="input" type="number" name={name} min={0} max={100} defaultValue={v ?? ""} /></div>
  );
  return (
    <ActionForm action={saveFilmAction} className={`grid items-end gap-2 sm:grid-cols-12 ${f ? "" : "rounded-lg bg-slate-50 p-2"}`}>
      <input type="hidden" name="id" value={f?.id ?? ""} />
      <div>
        <label className="label text-xs">Mã</label>
        {f ? <div className="py-2 text-sm font-medium">{f.code}</div> : <input className="input" name="code" required placeholder="Mã mới" />}
      </div>
      <div className="sm:col-span-2"><label className="label text-xs">Tên</label><input className="input" name="name" defaultValue={f?.name} required /></div>
      <div className="sm:col-span-2">
        <label className="label text-xs">Dòng</label>
        <select className="input" name="seriesId" defaultValue={f?.seriesId ?? seriesId}>{series.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      </div>
      {num("vlt", "VLT %", f?.vlt)}
      {num("uv", "UV %", f?.uv ?? (f ? null : 99))}
      {num("tser", "TSER %", f?.tser)}
      {num("glare", "Giảm chói %", f?.glare)}
      {num("privacy", "Riêng tư %", f?.privacy)}
      <label className="flex items-center gap-1 pb-2 text-xs"><input type="checkbox" name="active" defaultChecked={f?.active ?? true} /> Bán</label>
      <div><input type="hidden" name="sortOrder" value={f?.sortOrder ?? 99} /><SubmitButton className="btn-secondary w-full">{f ? "Lưu" : "Thêm"}</SubmitButton></div>
    </ActionForm>
  );
}
