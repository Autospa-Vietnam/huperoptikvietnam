import { displayPlate, formatDate } from "@/lib/format";
import { maskName, maskPhone, type WarrantyFull } from "@/lib/warranty";
import { Badge } from "@/components/ui";

/** Thẻ bảo hành điện tử. full=false: che bớt thông tin cá nhân (trang tra cứu công khai). */
export function WarrantyCard({ w, full = false }: { w: WarrantyFull; full?: boolean }) {
  const now = new Date();
  return (
    <div className={`card mb-4 border-t-4 ${w.status === "ACTIVE" ? "border-t-green-600" : "border-t-red-600 opacity-90"}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <div className="text-xs text-slate-500">Mã bảo hành</div>
          <div className="text-2xl font-bold tracking-wider">{w.code}</div>
        </div>
        {w.status === "ACTIVE" ? <Badge tone="green">Đang hiệu lực</Badge> : <Badge tone="red">Đã huỷ</Badge>}
      </div>
      <div className="grid gap-3 text-sm sm:grid-cols-3">
        <Field k="Chủ xe" v={full ? w.customerName : maskName(w.customerName)} />
        <Field k="Biển số" v={displayPlate(w.plate)} />
        <Field k="Xe" v={`${w.carBrand} ${w.carModel} ${w.carYear}`} />
        <Field k="Ngày thi công" v={formatDate(w.installDate)} />
        <Field k="Đại lý thi công" v={w.dealer.name} />
        <Field k="Số điện thoại" v={full ? w.phone : maskPhone(w.phone)} />
        {full && <Field k="Số khung (VIN)" v={w.vin || "—"} />}
        {full && w.color && <Field k="Màu xe" v={w.color} />}
        {full && w.createdBy && <Field k="Người kích hoạt" v={w.createdBy.name} />}
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="table">
          <thead>
            <tr><th>Vị trí</th><th>Mã film</th><th>Hạn bảo hành</th></tr>
          </thead>
          <tbody>
            {w.items.map((i) => (
              <tr key={i.id}>
                <td>{i.position}</td>
                <td>{i.filmName}</td>
                <td className="whitespace-nowrap">
                  {formatDate(i.expiresAt)} ({i.years} năm){" "}
                  {w.status === "ACTIVE" && (i.expiresAt >= now ? <Badge tone="green">Còn hạn</Badge> : <Badge tone="slate">Hết hạn</Badge>)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {w.status === "REVOKED" && <p className="mt-3 text-sm text-red-700">Đã huỷ{w.revokedAt ? ` ngày ${formatDate(w.revokedAt)}` : ""}: {w.revokeReason}</p>}
      {full && w.note && <p className="mt-3 text-sm text-slate-600">Ghi chú: {w.note}</p>}
    </div>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{k}</div>
      <div>{v}</div>
    </div>
  );
}
