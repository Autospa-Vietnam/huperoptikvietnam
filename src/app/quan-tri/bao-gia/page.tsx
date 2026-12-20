import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatDateTime, formatVND } from "@/lib/format";
import { updateQuoteStatusAction } from "@/app/actions/warranty";
import { Empty, PageHeader } from "@/components/ui";

const STATUS: Record<string, string> = { NEW: "Mới", CONTACTED: "Đã liên hệ", DONE: "Đã thi công", CANCELLED: "Huỷ" };
type Item = { position: string; filmName: string; price: number };

export default async function QuotesPage() {
  const user = await requireUser();
  const quotes = await db.quoteRequest.findMany({
    where: user.role === "DEALER" ? { dealerId: user.dealerId! } : {},
    include: { dealer: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <div>
      <PageHeader title="Yêu cầu báo giá từ website" subtitle="Khách tự chọn xe và mã film trên website, giá đã gồm VAT." />
      {quotes.length === 0 ? (
        <Empty>Chưa có yêu cầu báo giá.</Empty>
      ) : (
        <div className="card">
          <table className="table">
            <thead><tr><th>Mã / ngày</th><th>Khách</th><th>Xe</th><th>Hạng mục</th><th className="text-right">Tổng (gồm VAT)</th>{user.role !== "DEALER" && <th>Đại lý</th>}<th>Trạng thái</th></tr></thead>
            <tbody>
              {quotes.map((q) => (
                <tr key={q.id}>
                  <td><Link href={`/bao-gia/${q.id}`} target="_blank" className="font-medium text-red-700">{q.code}</Link><div className="text-xs text-slate-500">{formatDateTime(q.createdAt)}</div></td>
                  <td>{q.name}<div><a className="text-xs text-red-700" href={`tel:${q.phone}`}>{q.phone}</a></div>{q.note && <div className="text-xs text-slate-500">{q.note}</div>}</td>
                  <td>{q.carBrand} {q.carModel} {q.carYear}</td>
                  <td className="text-xs">{(q.items as Item[]).map((i, k) => <div key={k}>{i.position}: {i.filmName}</div>)}</td>
                  <td className="text-right whitespace-nowrap">{formatVND(q.total)}</td>
                  {user.role !== "DEALER" && <td>{q.dealer?.name ?? "—"}</td>}
                  <td>
                    <form action={updateQuoteStatusAction} className="flex gap-1">
                      <input type="hidden" name="id" value={q.id} />
                      <select name="status" defaultValue={q.status} className="input !py-1 !text-xs">
                        {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                      <button className="btn-secondary !px-2 !py-1 !text-xs">Lưu</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
