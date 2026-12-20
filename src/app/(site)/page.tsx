import Link from "next/link";
import { db } from "@/lib/db";

export default async function HomePage() {
  const series = await db.filmSeries.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  const ceramic = series.find((s) => s.code === "ceramic");
  return (
    <>
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_75%_30%,#2b3d55_0,#0f172a_60%)] py-24 text-white md:py-32">
        <div className="pointer-events-none absolute -top-20 -right-32 h-[36rem] w-[36rem] rounded-full bg-[conic-gradient(from_200deg,transparent,rgba(251,191,36,.18),transparent_40%)] blur-md" />
        <div className="container-site relative">
          <p className="text-xs tracking-[0.25em] text-amber-300 uppercase">Hüper Optik™ · Touch of Life</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold md:text-6xl">The Ceramic Difference</h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-300">
            Dòng Ceramic Series cao cấp nhất của Hüper Optik được tạo nên từ hai lớp Titanium Nitride (TiN), từng được cấp bằng sáng chế Mỹ cho cấu trúc film đa lớp tiên tiến.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/bao-gia" className="btn-primary px-6 py-3 text-base">Xây dựng báo giá cho xe của bạn</Link>
            <Link href="/bao-hanh" className="btn border border-white/60 px-6 py-3 text-base text-white hover:bg-white/10">Kiểm tra bảo hành</Link>
          </div>
        </div>
      </section>

      <section className="container-site relative z-10 -mt-10">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-slate-200 shadow-lg md:grid-cols-4">
          {[
            ["99%", "Cản tia UV"],
            ["1998", "Bằng sáng chế film nano-ceramic đầu tiên"],
            ["0", "Nhiễu sóng GPS, điện thoại, ETC"],
            [`${ceramic?.warrantyYears ?? 10} năm`, "Bảo hành điện tử Ceramic*"],
          ].map(([v, l]) => (
            <div key={l} className="bg-white p-6 text-center">
              <div className="text-2xl font-bold text-red-600 md:text-3xl">{v}</div>
              <div className="mt-1 text-sm text-slate-500">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-site py-14">
        <h2 className="mb-6 text-2xl font-semibold">Các dòng film</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {series.map((s) => (
            <Link key={s.id} href={`/san-pham?s=${s.code}`} className="card block transition hover:-translate-y-1 hover:border-red-500 hover:shadow-md">
              <h3 className="mb-2 font-semibold">{s.name}</h3>
              <p className="text-sm text-slate-600">{s.description}</p>
              <p className="mt-3 text-sm font-medium text-red-600">Xem mã film →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-14">
        <div className="container-site grid gap-10 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 className="mb-4 text-2xl font-semibold">Về Hüper Optik</h2>
            <p className="mb-3 text-slate-700">
              Hüper Optik tự hào là người tiên phong. Năm 1998, thương hiệu trở thành công ty đầu tiên được cấp bằng sáng chế công nghệ film cách nhiệt nano-ceramic. Hành trình của Hüper Optik được ví như câu chuyện của Joseph von Fraunhofer (1787–1826), cậu bé mồ côi vượt nghịch cảnh để trở thành một trong những nhà khoa học, doanh nhân quang học lừng danh nhất nước Đức.
            </p>
            <p className="text-slate-700">Hơn hai thập kỷ sau, Hüper Optik vẫn dẫn đầu đổi mới, mang đến các giải pháp chuẩn mực cho ô tô và công trình.</p>
          </div>
          <div className="rounded-xl border-l-4 border-red-600 bg-white p-6 shadow-sm">
            <h3 className="mb-3 font-semibold">Quy trình 4 bước</h3>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
              <li><b>Chọn xe và mã film</b> từng vị trí ngay trên website, xem giá đã gồm VAT.</li>
              <li><b>Gửi báo giá</b> tới đại lý ủy quyền gần bạn.</li>
              <li><b>Thi công</b> tại đại lý được nhà phân phối cấp quyền.</li>
              <li><b>Nhận mã bảo hành điện tử</b>, tra cứu bằng biển số hoặc số điện thoại.</li>
            </ol>
          </div>
        </div>
      </section>
      <p className="container-site py-4 text-xs text-slate-500">* Thời hạn bảo hành theo từng dòng film, áp dụng khi thi công tại đại lý ủy quyền.</p>
    </>
  );
}
