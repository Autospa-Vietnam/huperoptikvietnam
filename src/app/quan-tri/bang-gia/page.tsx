import { requireAdmin } from "@/lib/auth";
import { getCatalog } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { savePricesAction, saveSettingsAction } from "@/app/actions/admin";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { PageHeader } from "@/components/ui";

export default async function PriceAdminPage() {
  await requireAdmin();
  const [cat, s] = await Promise.all([getCatalog(), getSettings()]);
  return (
    <div className="space-y-6">
      <PageHeader title="Bảng giá & VAT" subtitle="Nhập đơn giá ĐÃ GỒM VAT cho phân khúc chuẩn (100%). Giá phân khúc khác = giá chuẩn × hệ số, làm tròn 50.000đ. Nhập 0 nếu mã film không áp dụng cho vị trí." />
      <ActionForm action={savePricesAction} className="space-y-4">
        <div className="card">
          <table className="table">
            <thead><tr><th>Mã film</th>{cat.positions.map((p) => <th key={p.id} className="text-right">{p.shortName}</th>)}</tr></thead>
            <tbody>
              {cat.series.map((se) => [
                <tr key={se.id}><td colSpan={cat.positions.length + 1} className="bg-amber-50 font-semibold text-amber-900">{se.name}</td></tr>,
                ...cat.films.filter((f) => f.seriesId === se.id).map((f) => (
                  <tr key={f.id}>
                    <td className="font-medium whitespace-nowrap">{f.name}</td>
                    {cat.positions.map((p) => (
                      <td key={p.id}><input className="input min-w-28 text-right" name={`p:${f.id}:${p.id}`} inputMode="numeric" defaultValue={cat.prices[f.id]?.[p.id] ?? 0} /></td>
                    ))}
                  </tr>
                )),
              ])}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2 className="mb-3 font-semibold">Hệ số giá theo phân khúc xe (%)</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cat.classes.map((c) => (
              <div key={c.id}><label className="label">{c.code} · {c.name}</label><input className="input" type="number" min={10} max={500} name={`cls:${c.id}`} defaultValue={c.factor} /></div>
            ))}
          </div>
        </div>
        <SubmitButton>Lưu bảng giá</SubmitButton>
      </ActionForm>

      <div className="card">
        <h2 className="mb-3 font-semibold">Thông tin công ty & thuế</h2>
        <ActionForm action={saveSettingsAction} className="grid gap-3 sm:grid-cols-3">
          <div><label className="label">Thuế VAT (%)</label><input className="input" type="number" name="vatRate" min={0} max={20} step="0.5" defaultValue={s.vatRate} /></div>
          <div><label className="label">Hiệu lực báo giá (ngày)</label><input className="input" type="number" name="quoteValidDays" min={1} defaultValue={s.quoteValidDays} /></div>
          <div><label className="label">Hotline</label><input className="input" name="hotline" defaultValue={s.hotline} /></div>
          <div><label className="label">Tên công ty</label><input className="input" name="companyName" defaultValue={s.companyName} /></div>
          <div><label className="label">Địa chỉ</label><input className="input" name="companyAddress" defaultValue={s.companyAddress} /></div>
          <div><label className="label">Email</label><input className="input" name="email" defaultValue={s.email} /></div>
          <div className="sm:col-span-3"><SubmitButton>Lưu</SubmitButton></div>
        </ActionForm>
      </div>
    </div>
  );
}
