import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Tabs } from "@/components/ui";

export const metadata: Metadata = { title: "Sản phẩm" };

export default async function ProductsPage({ searchParams }: PageProps<"/san-pham">) {
  const { s } = await searchParams;
  const series = await db.filmSeries.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: { films: { where: { active: true }, orderBy: { sortOrder: "asc" } } },
  });
  const cur = series.find((x) => x.code === s) ?? series[0];
  return (
    <section className="container-site py-10">
      <h1 className="mb-6 text-3xl font-bold">Film cách nhiệt ô tô</h1>
      <Tabs items={series.map((x) => ({ key: x.code, label: x.name, href: `/san-pham?s=${x.code}` }))} active={cur?.code ?? ""} />
      {cur && (
        <>
          <p className="max-w-3xl text-lg text-slate-700">{cur.description}</p>
          <p className="mt-3"><span className="badge bg-amber-100 text-amber-800">Bảo hành {cur.warrantyYears} năm</span></p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cur.films.map((f) => {
              const dark = 1 - (f.vlt ?? 50) / 100;
              return (
                <div key={f.id} className="card">
                  <div
                    className="mb-3 h-24 rounded-lg"
                    style={{ background: `linear-gradient(135deg, rgba(15,23,42,${dark}), rgba(30,58,95,${Math.max(dark - 0.05, 0)})), linear-gradient(120deg,#9fc3e6,#e9f2fb 60%,#bcd4ea)` }}
                  />
                  <h3 className="font-semibold">{f.name} <span className="text-xs font-normal text-slate-500">{f.code}</span></h3>
                  <dl className="mt-2 divide-y divide-dashed divide-slate-200 text-sm">
                    <Row k="Truyền sáng (VLT)" v={f.vlt != null ? `${f.vlt}%` : "Xem catalogue"} />
                    {f.uv != null && <Row k="Cản UV" v={`${f.uv}%`} />}
                    {f.tser != null && <Row k="Loại bỏ năng lượng mặt trời (TSER)" v={`${f.tser}%`} />}
                    {f.glare != null && <Row k="Giảm chói" v={`${f.glare}%`} />}
                    {f.privacy != null && <Row k="Riêng tư ban ngày" v={`${f.privacy}%`} />}
                  </dl>
                  <Link href="/bao-gia" className="btn-secondary mt-4">Báo giá</Link>
                </div>
              );
            })}
          </div>
        </>
      )}
      <p className="mt-6 text-xs text-slate-500">Thông số tham khảo theo tài liệu Hüper Optik; giá trị thực tế phụ thuộc loại kính xe.</p>
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between py-1.5">
      <dt className="text-slate-500">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}
