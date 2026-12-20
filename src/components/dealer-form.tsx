import { saveDealerAction } from "@/app/actions/admin";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { PROVINCES } from "@/lib/provinces";

type D = { id: string; name: string; province: string; address: string; phone: string; mapUrl: string | null; showOnSite: boolean; sortOrder: number };

export function DealerForm({ d }: { d?: D }) {
  return (
    <ActionForm action={saveDealerAction} className="grid gap-3 sm:grid-cols-3">
      <input type="hidden" name="id" value={d?.id ?? ""} />
      <div><label className="label">Tên đại lý *</label><input className="input" name="name" defaultValue={d?.name} required /></div>
      <div>
        <label className="label">Tỉnh / thành *</label>
        <input className="input" name="province" list="provinces" defaultValue={d?.province} required />
        <datalist id="provinces">{PROVINCES.map((p) => <option key={p} value={p} />)}</datalist>
      </div>
      <div><label className="label">Điện thoại *</label><input className="input" name="phone" defaultValue={d?.phone} required /></div>
      <div className="sm:col-span-2"><label className="label">Địa chỉ *</label><input className="input" name="address" defaultValue={d?.address} required /></div>
      <div><label className="label">Thứ tự hiển thị</label><input className="input" name="sortOrder" type="number" defaultValue={d?.sortOrder ?? 0} /></div>
      <div className="sm:col-span-2"><label className="label">Link Google Maps (tuỳ chọn)</label><input className="input" name="mapUrl" defaultValue={d?.mapUrl ?? ""} placeholder="https://maps.app.goo.gl/…" /></div>
      <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" name="showOnSite" defaultChecked={d?.showOnSite ?? true} /> Hiện trên website</label>
      <div className="sm:col-span-3"><SubmitButton>{d ? "Lưu thông tin" : "Thêm đại lý"}</SubmitButton></div>
    </ActionForm>
  );
}
