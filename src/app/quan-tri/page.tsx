import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { PageHeader, Stat } from "@/components/ui";

export default async function DashboardPage({ searchParams }: PageProps<"/quan-tri">) {
  const user = await requireUser();
  const { error } = await searchParams;
  const mine = user.role === "DEALER" ? { dealerId: user.dealerId! } : {};
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const [active, thisMonth, newQuotes, dealer, series] = await Promise.all([
    db.warranty.count({ where: { ...mine, status: "ACTIVE" } }),
    db.warranty.count({ where: { ...mine, createdAt: { gte: monthStart } } }),
    db.quoteRequest.count({ where: { ...mine, status: "NEW" } }),
    user.dealerId ? db.dealer.findUnique({ where: { id: user.dealerId } }) : null,
    db.filmSeries.findMany(),
  ]);
  const seriesName = Object.fromEntries(series.map((s) => [s.code, s.name]));
  return (
    <div>
      <PageHeader title={user.dealerName ? `Cổng đại lý · ${user.dealerName}` : "Tổng quan"} actions={<Link href="/quan-tri/bao-hanh/moi" className="btn-primary">+ Kích hoạt bảo hành</Link>} />
      {error === "forbidden" && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">Tài khoản của bạn không có quyền vào trang đó.</div>}
      {dealer && (
        <div className={`mb-4 rounded-xl p-4 text-sm ${dealer.canWarranty ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
          {dealer.canWarranty ? (
            <>Được cấp quyền kích hoạt bảo hành: <b>{dealer.allowedSeries.map((c) => seriesName[c] ?? c).join(", ")}</b> · Đã dùng <b>{active}</b>{dealer.quota != null ? ` / ${dealer.quota}` : ""} lượt</>
          ) : (
            <>Đại lý <b>chưa được cấp quyền</b> kích hoạt bảo hành. Liên hệ nhà phân phối.</>
          )}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Bảo hành đang hiệu lực" value={active} href="/quan-tri/bao-hanh" />
        <Stat label="Kích hoạt trong tháng" value={thisMonth} href="/quan-tri/bao-hanh" />
        <Stat label="Yêu cầu báo giá mới" value={newQuotes} href="/quan-tri/bao-gia" />
      </div>
    </div>
  );
}
