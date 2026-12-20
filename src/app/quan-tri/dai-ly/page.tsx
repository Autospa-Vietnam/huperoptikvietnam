import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Badge, PageHeader } from "@/components/ui";
import { DealerForm } from "@/components/dealer-form";

export default async function DealersAdminPage() {
  await requireAdmin();
  const [dealers, used, series] = await Promise.all([
    db.dealer.findMany({ orderBy: [{ active: "desc" }, { province: "asc" }, { name: "asc" }], include: { _count: { select: { users: true } } } }),
    db.warranty.groupBy({ by: ["dealerId"], where: { status: "ACTIVE" }, _count: true }),
    db.filmSeries.findMany(),
  ]);
  const usedMap = Object.fromEntries(used.map((u) => [u.dealerId, u._count]));
  const seriesName = Object.fromEntries(series.map((s) => [s.code, s.name]));
  return (
    <div>
      <PageHeader title="Đại lý & phân quyền bảo hành" subtitle="Bấm vào đại lý để cấp quyền bảo hành theo dòng film, đặt hạn mức và tạo tài khoản đăng nhập." />
      <div className="card mb-6">
        <table className="table">
          <thead><tr><th>Mã</th><th>Đại lý</th><th>Tỉnh/TP</th><th>Quyền bảo hành</th><th>Đã kích hoạt</th><th>Tài khoản</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {dealers.map((d) => (
              <tr key={d.id}>
                <td>{d.code}</td>
                <td><Link href={`/quan-tri/dai-ly/${d.id}`} className="font-medium text-red-700">{d.name}</Link><div className="text-xs text-slate-500">{d.phone}</div></td>
                <td>{d.province}</td>
                <td>{d.canWarranty ? <><Badge tone="green">BẬT</Badge> <span className="text-xs">{d.allowedSeries.map((c) => seriesName[c] ?? c).join(", ")}</span></> : <Badge tone="red">TẮT</Badge>}</td>
                <td>{usedMap[d.id] ?? 0}{d.quota != null ? ` / ${d.quota}` : ""}</td>
                <td>{d._count.users}</td>
                <td>{d.active ? (d.showOnSite ? "Hoạt động" : "Ẩn trên web") : <Badge tone="red">Đã khoá</Badge>}</td>
              </tr>
            ))}
            {dealers.length === 0 && <tr><td colSpan={7} className="text-center text-slate-500">Chưa có đại lý.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h2 className="mb-3 font-semibold">Thêm đại lý</h2>
        <DealerForm />
      </div>
    </div>
  );
}
