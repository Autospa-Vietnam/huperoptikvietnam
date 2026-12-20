import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { saveCarModelAction } from "@/app/actions/admin";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { PageHeader } from "@/components/ui";

export default async function CarsAdminPage() {
  await requireAdmin();
  const [brands, classes] = await Promise.all([
    db.carBrand.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { models: { orderBy: { name: "asc" } } } }),
    db.vehicleClass.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div className="space-y-6">
      <PageHeader title="Danh mục xe" subtitle="Hãng, dòng xe, đời xe và phân khúc giá dùng cho báo giá và kích hoạt bảo hành." />
      <div className="card">
        <h2 className="mb-2 font-semibold">Thêm dòng xe</h2>
        <datalist id="brands">{brands.map((b) => <option key={b.id} value={b.name} />)}</datalist>
        <Row classes={classes} />
      </div>
      {brands.map((b) => (
        <details key={b.id} className="card">
          <summary className="cursor-pointer font-semibold">{b.name} <span className="text-sm font-normal text-slate-500">({b.models.length} dòng xe)</span></summary>
          <div className="mt-3 space-y-2">{b.models.map((m) => <Row key={m.id} m={m} classes={classes} />)}</div>
        </details>
      ))}
    </div>
  );
}

type M = { id: string; name: string; classId: string; yearFrom: number; yearTo: number | null; hasSunroof: boolean; active: boolean };
type C = { id: string; code: string; name: string };

function Row({ m, classes }: { m?: M; classes: C[] }) {
  return (
    <ActionForm action={saveCarModelAction} className={`grid items-end gap-2 sm:grid-cols-12 ${m ? "" : "rounded-lg bg-slate-50 p-2"}`}>
      <input type="hidden" name="id" value={m?.id ?? ""} />
      {!m && <div className="sm:col-span-2"><label className="label text-xs">Hãng</label><input className="input" name="brand" list="brands" required /></div>}
      <div className={m ? "sm:col-span-3" : "sm:col-span-2"}><label className="label text-xs">Dòng xe</label><input className="input" name="name" defaultValue={m?.name} required /></div>
      <div className="sm:col-span-3">
        <label className="label text-xs">Phân khúc giá</label>
        <select className="input" name="classId" defaultValue={m?.classId}>{classes.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}</select>
      </div>
      <div><label className="label text-xs">Từ năm</label><input className="input" type="number" name="yearFrom" defaultValue={m?.yearFrom ?? new Date().getFullYear()} required /></div>
      <div><label className="label text-xs">Đến năm</label><input className="input" type="number" name="yearTo" defaultValue={m?.yearTo ?? ""} placeholder="nay" /></div>
      <label className="flex items-center gap-1 pb-2 text-xs"><input type="checkbox" name="hasSunroof" defaultChecked={m?.hasSunroof} /> Cửa sổ trời</label>
      <label className="flex items-center gap-1 pb-2 text-xs"><input type="checkbox" name="active" defaultChecked={m?.active ?? true} /> Hiện</label>
      <div><SubmitButton className="btn-secondary w-full">{m ? "Lưu" : "Thêm"}</SubmitButton></div>
    </ActionForm>
  );
}
