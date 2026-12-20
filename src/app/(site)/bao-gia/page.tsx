import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getCatalog } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { submitQuoteAction } from "@/app/actions/quote";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { CarFilmPicker } from "@/components/car-film-picker";

export const metadata: Metadata = { title: "Xây dựng báo giá" };

export default async function QuotePage() {
  const [catalog, settings, dealers] = await Promise.all([
    getCatalog(),
    getSettings(),
    db.dealer.findMany({ where: { active: true, showOnSite: true }, orderBy: [{ province: "asc" }, { name: "asc" }] }),
  ]);
  return (
    <section className="container-site py-10">
      <h1 className="mb-2 text-3xl font-bold">Xây dựng báo giá</h1>
      <p className="mb-6 text-slate-600">Chọn xe, đời xe và mã film cho từng vị trí. Đơn giá hiển thị <b>đã gồm VAT {settings.vatRate}%</b>.</p>
      <ActionForm action={submitQuoteAction} className="space-y-6">
        <div className="card bg-slate-50">
          <CarFilmPicker catalog={catalog} presets />
        </div>
        <div className="card bg-slate-50">
          <h2 className="mb-3 font-semibold">Gửi báo giá tới đại lý</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className="label">Họ tên *</label><input className="input" name="name" maxLength={80} required /></div>
            <div><label className="label">Số điện thoại *</label><input className="input" name="phone" inputMode="tel" maxLength={15} required /></div>
            <div>
              <label className="label">Đại lý gần bạn</label>
              <select className="input" name="dealerId">
                <option value="">Nhà phân phối sắp xếp</option>
                {dealers.map((d) => <option key={d.id} value={d.id}>{d.province} – {d.name}</option>)}
              </select>
            </div>
            <div className="sm:col-span-3"><label className="label">Ghi chú</label><input className="input" name="note" maxLength={500} placeholder="Thời gian muốn thi công, yêu cầu thêm…" /></div>
          </div>
          <SubmitButton className="btn-primary mt-4">Gửi yêu cầu và xem báo giá</SubmitButton>
        </div>
      </ActionForm>
    </section>
  );
}
