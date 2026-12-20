import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { warrantySearch } from "@/lib/warranty";
import { displayPlate, formatDate } from "@/lib/format";
import { Badge, Empty, PageHeader } from "@/components/ui";
import type { Prisma } from "@/generated/prisma/client";

export default async function WarrantyListPage({ searchParams }: PageProps<"/quan-tri/bao-hanh">) {
  const user = await requireUser();
  const { q, dealer } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const and: Prisma.WarrantyWhereInput[] = [];
  if (user.role === "DEALER") and.push({ dealerId: user.dealerId! });
  else if (typeof dealer === "string" && dealer) and.push({ dealerId: dealer });
  const s = warrantySearch(query);
  if (s) and.push(s);
  const [list, dealers] = await Promise.all([
    db.warranty.findMany({ where: { AND: and }, include: { dealer: true, items: true }, orderBy: { createdAt: "desc" }, take: 200 }),
    user.role === "DEALER" ? [] : db.dealer.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <PageHeader title="Bảo hành điện tử" subtitle={`${list.length} bảo hành${list.length === 200 ? " (hiện 200 mới nhất)" : ""}`} actions={<Link href="/quan-tri/bao-hanh/moi" className="btn-primary">+ Kích hoạt</Link>} />
      <form className="mb-4 flex flex-wrap gap-2">
        <input className="input max-w-xs" name="q" defaultValue={query} placeholder="Mã / biển số / SĐT / VIN" />
        {user.role !== "DEALER" && (
          <select className="input max-w-xs" name="dealer" defaultValue={typeof dealer === "string" ? dealer : ""}>
            <option value="">Tất cả đại lý</option>
            {dealers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        )}
        <button className="btn-secondary">Lọc</button>
      </form>
      {list.length === 0 ? (
        <Empty>Chưa có bảo hành nào.</Empty>
      ) : (
        <div className="card">
          <table className="table">
            <thead><tr><th>Mã</th><th>Ngày thi công</th><th>Chủ xe</th><th>Xe / biển số</th><th>Film</th>{user.role !== "DEALER" && <th>Đại lý</th>}<th>Trạng thái</th></tr></thead>
            <tbody>
              {list.map((w) => (
                <tr key={w.id}>
                  <td><Link className="font-medium text-red-700" href={`/quan-tri/bao-hanh/${w.id}`}>{w.code}</Link></td>
                  <td className="whitespace-nowrap">{formatDate(w.installDate)}</td>
                  <td>{w.customerName}<div className="text-xs text-slate-500">{w.phone}</div></td>
                  <td>{w.carBrand} {w.carModel} {w.carYear}<div className="text-xs text-slate-500">{displayPlate(w.plate)}</div></td>
                  <td className="text-xs">{w.items.map((i) => i.filmName).join(", ")}</td>
                  {user.role !== "DEALER" && <td>{w.dealer.name}</td>}
                  <td>{w.status === "ACTIVE" ? <Badge tone="green">Hiệu lực</Badge> : <Badge tone="red">Đã huỷ</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
