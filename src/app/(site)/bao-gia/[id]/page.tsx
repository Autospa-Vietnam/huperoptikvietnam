import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { formatDate, formatVND } from "@/lib/format";
import { splitVat } from "@/lib/pricing";
import { PrintButton } from "@/components/print-button";

export const metadata: Metadata = { title: "Báo giá", robots: { index: false } };

type Item = { position: string; filmName: string; warrantyYears: number; price: number };

export default async function QuoteViewPage({ params }: PageProps<"/bao-gia/[id]">) {
  const { id } = await params;
  const [q, s] = await Promise.all([db.quoteRequest.findUnique({ where: { id }, include: { dealer: true } }), getSettings()]);
  if (!q) notFound();
  const items = q.items as Item[];
  const { net, vat } = splitVat(q.total, s.vatRate);
  return (
    <section className="container-site max-w-3xl py-10">
      <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800 print:hidden">
        Đã gửi yêu cầu {q.code}. {q.dealer ? `${q.dealer.name} sẽ liên hệ bạn sớm.` : "Nhà phân phối sẽ liên hệ bạn sớm."}
      </div>
      <div className="card">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <div className="font-bold tracking-widest"><span className="text-red-600">HÜPER</span> OPTIK VIỆT NAM</div>
            <div className="text-xs text-slate-500">{s.companyName} · Hotline {s.hotline}</div>
          </div>
          <PrintButton />
        </div>
        <h1 className="mb-1 text-xl font-bold">BÁO GIÁ DÁN FILM CÁCH NHIỆT</h1>
        <p className="text-sm text-slate-600">Số {q.code} · Ngày {formatDate(q.createdAt)} · Hiệu lực {s.quoteValidDays} ngày</p>
        <div className="mt-4 grid gap-1 text-sm sm:grid-cols-2">
          <div>Khách hàng: <b>{q.name}</b></div>
          <div>Điện thoại: {q.phone}</div>
          <div>Xe: <b>{q.carBrand} {q.carModel} {q.carYear}</b></div>
          <div>Phân khúc: {q.className}</div>
          {q.dealer && <div className="sm:col-span-2">Đại lý: {q.dealer.name} – {q.dealer.address}, {q.dealer.province} – {q.dealer.phone}</div>}
        </div>
        <table className="table mt-4">
          <thead><tr><th>Vị trí</th><th>Mã film</th><th>Bảo hành</th><th className="text-right">Đơn giá (gồm VAT)</th></tr></thead>
          <tbody>
            {items.map((i, k) => (
              <tr key={k}><td>{i.position}</td><td>{i.filmName}</td><td>{i.warrantyYears} năm</td><td className="text-right tabular-nums">{formatVND(i.price)}</td></tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={3} className="text-right">Chưa VAT</td><td className="text-right tabular-nums">{formatVND(net)}</td></tr>
            <tr><td colSpan={3} className="text-right">VAT {s.vatRate}%</td><td className="text-right tabular-nums">{formatVND(vat)}</td></tr>
            <tr><td colSpan={3} className="text-right font-bold">TỔNG CỘNG</td><td className="text-right font-bold text-red-600 tabular-nums">{formatVND(q.total)}</td></tr>
          </tfoot>
        </table>
        <p className="mt-4 text-xs text-slate-500">Giá có thể thay đổi theo kích thước kính thực tế. Bảo hành điện tử được đại lý ủy quyền kích hoạt sau khi thi công, tra cứu tại mục Kiểm tra bảo hành.</p>
      </div>
    </section>
  );
}
