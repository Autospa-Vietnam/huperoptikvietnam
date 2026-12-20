import Link from "next/link";
import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { classPrice } from "@/lib/pricing";
import { formatVND } from "@/lib/format";
import { Tabs } from "@/components/ui";

export const metadata: Metadata = { title: "Bảng giá dịch vụ" };

export default async function PriceListPage({ searchParams }: PageProps<"/bang-gia">) {
  const { c } = await searchParams;
  const [cat, settings] = await Promise.all([getCatalog(), getSettings()]);
  const cls = cat.classes.find((x) => x.code === c) ?? cat.classes.find((x) => x.factor === 100) ?? cat.classes[0];
  return (
    <section className="container-site py-10">
      <h1 className="mb-2 text-3xl font-bold">Bảng giá dịch vụ</h1>
      <p className="mb-6 text-slate-600">Đơn giá trọn gói vật tư và thi công, <b>đã gồm VAT {settings.vatRate}%</b>. Chọn phân khúc xe:</p>
      <Tabs items={cat.classes.map((x) => ({ key: x.code, label: x.name, href: `/bang-gia?c=${x.code}` }))} active={cls?.code ?? ""} />
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="table">
          <thead className="bg-slate-900">
            <tr>
              <th className="!text-white">Mã film</th>
              {cat.positions.map((p) => <th key={p.id} className="!text-right !text-white">{p.shortName}</th>)}
            </tr>
          </thead>
          <tbody>
            {cat.series.map((s) => (
              <SeriesRows key={s.id} s={s} cat={cat} factor={cls?.factor ?? 100} />
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-slate-500">&quot;—&quot; là mã film không áp dụng cho vị trí đó. Kính lái theo quy định phải bảo đảm độ truyền sáng tối thiểu 70%. Giá có thể thay đổi theo kích thước kính thực tế.</p>
      <Link href="/bao-gia" className="btn-primary mt-6">Lên báo giá theo xe của bạn</Link>
    </section>
  );
}

function SeriesRows({ s, cat, factor }: { s: Awaited<ReturnType<typeof getCatalog>>["series"][number]; cat: Awaited<ReturnType<typeof getCatalog>>; factor: number }) {
  const films = cat.films.filter((f) => f.seriesId === s.id);
  return (
    <>
      <tr>
        <td colSpan={cat.positions.length + 1} className="bg-amber-50 font-semibold text-amber-900">{s.name} · bảo hành {s.warrantyYears} năm</td>
      </tr>
      {films.map((f) => (
        <tr key={f.id}>
          <td className="font-medium">{f.name}</td>
          {cat.positions.map((p) => {
            const v = classPrice(cat.prices[f.id]?.[p.id] ?? 0, factor);
            return <td key={p.id} className="text-right whitespace-nowrap tabular-nums">{v ? formatVND(v) : "—"}</td>;
          })}
        </tr>
      ))}
    </>
  );
}
