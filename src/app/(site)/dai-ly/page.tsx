import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Empty, Tabs } from "@/components/ui";

export const metadata: Metadata = { title: "Hệ thống đại lý" };

export default async function DealersPage({ searchParams }: PageProps<"/dai-ly">) {
  const { p } = await searchParams;
  const [dealers, series] = await Promise.all([
    db.dealer.findMany({ where: { active: true, showOnSite: true }, orderBy: [{ province: "asc" }, { sortOrder: "asc" }, { name: "asc" }] }),
    db.filmSeries.findMany(),
  ]);
  const seriesName = Object.fromEntries(series.map((s) => [s.code, s.name]));
  const provinces = [...new Set(dealers.map((d) => d.province))];
  const list = dealers.filter((d) => !p || d.province === p);
  return (
    <section className="container-site py-10">
      <h1 className="mb-6 text-3xl font-bold">Hệ thống đại lý ủy quyền</h1>
      <Tabs
        items={[{ key: "", label: "Tất cả", href: "/dai-ly" }, ...provinces.map((x) => ({ key: x, label: x, href: `/dai-ly?p=${encodeURIComponent(x)}` }))]}
        active={typeof p === "string" ? p : ""}
      />
      {list.length === 0 ? (
        <Empty>Chưa có đại lý tại khu vực này.</Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((d) => (
            <div key={d.id} className="card">
              <h3 className="font-semibold">{d.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{d.address}, {d.province}</p>
              <p className="mt-1 text-sm">☎ <a className="text-red-600" href={`tel:${d.phone.replace(/\s/g, "")}`}>{d.phone}</a></p>
              <div className="mt-3">
                {d.canWarranty && d.allowedSeries.length > 0 ? (
                  <span className="badge bg-green-100 text-green-700">✓ Ủy quyền bảo hành: {d.allowedSeries.map((c) => seriesName[c] ?? c).join(", ")}</span>
                ) : (
                  <span className="badge bg-slate-100 text-slate-600">Điểm bán, bảo hành qua nhà phân phối</span>
                )}
              </div>
              <a
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm text-red-600"
                href={d.mapUrl && d.mapUrl.startsWith("https://") ? d.mapUrl : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${d.address}, ${d.province}`)}`}
              >
                Xem bản đồ →
              </a>
            </div>
          ))}
        </div>
      )}
      <div className="card mt-8 bg-slate-50">
        <h3 className="font-semibold">Trở thành đại lý Hüper Optik</h3>
        <p className="mt-1 text-sm text-slate-600">Liên hệ nhà phân phối để được đào tạo thi công và cấp tài khoản kích hoạt bảo hành điện tử. <Link href="/" className="text-red-600">Thông tin liên hệ ở cuối trang.</Link></p>
      </div>
    </section>
  );
}
