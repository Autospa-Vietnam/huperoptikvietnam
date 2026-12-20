import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getCatalog } from "@/lib/catalog";
import { vnToday } from "@/lib/format";
import { activateWarrantyAction } from "@/app/actions/warranty";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { CarFilmPicker } from "@/components/car-film-picker";
import { PageHeader } from "@/components/ui";

export default async function NewWarrantyPage() {
  const user = await requireUser();
  const [catalog, dealer, dealers] = await Promise.all([
    getCatalog(),
    user.dealerId ? db.dealer.findUnique({ where: { id: user.dealerId } }) : null,
    user.role === "DEALER" ? [] : db.dealer.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  if (user.role === "DEALER") {
    if (!dealer?.canWarranty || dealer.allowedSeries.length === 0) {
      return (
        <div>
          <PageHeader title="Kích hoạt bảo hành" />
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-800">Đại lý chưa được cấp quyền kích hoạt bảo hành. Liên hệ nhà phân phối.</div>
        </div>
      );
    }
    if (dealer.quota != null) {
      const used = await db.warranty.count({ where: { dealerId: dealer.id, status: "ACTIVE" } });
      if (used >= dealer.quota)
        return (
          <div>
            <PageHeader title="Kích hoạt bảo hành" />
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-800">Đã dùng hết hạn mức {dealer.quota} lượt kích hoạt. Liên hệ nhà phân phối để nâng hạn mức.</div>
          </div>
        );
    }
  }
  if (user.role !== "DEALER" && dealers.length === 0) {
    return (
      <div>
        <PageHeader title="Kích hoạt bảo hành" />
        <p className="text-sm">Chưa có đại lý nào. {user.role === "ADMIN" && <Link className="text-red-700 underline" href="/quan-tri/dai-ly">Thêm đại lý</Link>}</p>
      </div>
    );
  }
  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Kích hoạt bảo hành điện tử"
        subtitle={user.role === "DEALER" ? "Chỉ hiện các mã film thuộc dòng đại lý được cấp quyền bảo hành." : "Nhà phân phối kích hoạt thay cho đại lý (không bị giới hạn quyền/hạn mức)."}
      />
      <ActionForm action={activateWarrantyAction} className="space-y-6">
        <div className="card space-y-3">
          <h2 className="font-semibold">Khách hàng</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className="label">Họ tên chủ xe *</label><input className="input" name="customerName" required maxLength={80} /></div>
            <div><label className="label">Số điện thoại *</label><input className="input" name="phone" required inputMode="tel" maxLength={15} /></div>
            <div><label className="label">Email</label><input className="input" name="email" type="email" maxLength={120} /></div>
            <div><label className="label">Ngày thi công *</label><input className="input" type="date" name="installDate" defaultValue={vnToday()} max={vnToday()} required /></div>
            {user.role !== "DEALER" && (
              <div className="sm:col-span-2">
                <label className="label">Đại lý thi công *</label>
                <select className="input" name="dealerId" required>
                  {dealers.map((d) => <option key={d.id} value={d.id}>{d.province} – {d.name}</option>)}
                </select>
              </div>
            )}
          </div>
        </div>
        <div className="card space-y-3">
          <h2 className="font-semibold">Xe và film đã thi công</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className="label">Biển số *</label><input className="input" name="plate" required maxLength={15} placeholder="30A-123.45" /></div>
            <div><label className="label">Số khung (VIN)</label><input className="input" name="vin" maxLength={20} /></div>
            <div><label className="label">Màu xe</label><input className="input" name="color" maxLength={30} /></div>
          </div>
          <CarFilmPicker catalog={catalog} allowedSeries={user.role === "DEALER" ? dealer!.allowedSeries : undefined} />
          <div><label className="label">Ghi chú</label><input className="input" name="note" maxLength={500} /></div>
        </div>
        <SubmitButton className="btn-primary">Kích hoạt bảo hành</SubmitButton>
      </ActionForm>
    </div>
  );
}
