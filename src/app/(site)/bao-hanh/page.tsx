import type { Metadata } from "next";
import { findWarranties } from "@/lib/warranty";
import { WarrantyCard } from "@/components/warranty-card";

export const metadata: Metadata = { title: "Kiểm tra bảo hành" };

export default async function WarrantyLookupPage({ searchParams }: PageProps<"/bao-hanh">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.slice(0, 40) : "";
  const results = query ? await findWarranties(query) : null;
  return (
    <section className="container-site max-w-3xl py-10">
      <h1 className="mb-2 text-3xl font-bold">Kiểm tra bảo hành</h1>
      <p className="mb-4 text-slate-600">Nhập <b>mã bảo hành</b>, <b>biển số xe</b>, <b>số khung</b> hoặc <b>số điện thoại</b> đã đăng ký.</p>
      <form className="mb-6 flex gap-2" action="/bao-hanh">
        <input className="input" name="q" defaultValue={query} placeholder="VD: HO26-AB12CD hoặc 30A12345" maxLength={40} required />
        <button className="btn-primary">Tra cứu</button>
      </form>
      {results && results.length === 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Không tìm thấy thông tin bảo hành. Nếu bạn vừa thi công, vui lòng liên hệ đại lý để được kích hoạt.
        </div>
      )}
      {results?.map((w) => <WarrantyCard key={w.id} w={w} />)}
    </section>
  );
}
