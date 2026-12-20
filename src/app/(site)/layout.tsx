import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const NAV = [
  ["/", "Trang chủ"],
  ["/san-pham", "Sản phẩm"],
  ["/bang-gia", "Bảng giá"],
  ["/bao-gia", "Báo giá"],
  ["/dai-ly", "Đại lý"],
  ["/bao-hanh", "Kiểm tra bảo hành"],
] as const;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, user] = await Promise.all([getSettings(), getCurrentUser()]);
  const login = user ? (
    <Link href="/quan-tri" className="btn-primary">{user.role === "DEALER" ? "Cổng đại lý" : "Quản trị"}</Link>
  ) : (
    <Link href="/login" className="btn-primary">Đại lý đăng nhập</Link>
  );
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 bg-slate-900 text-slate-200 print:hidden">
        <div className="container-site flex h-16 items-center justify-between gap-4">
          <Link href="/" className="font-bold tracking-[0.15em] text-white">
            <span className="text-red-500">HÜPER</span> OPTIK <span className="ml-1 text-[10px] tracking-widest text-amber-300">VIỆT NAM</span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} className="rounded-md px-3 py-2 text-sm hover:bg-slate-800 hover:text-white">{label}</Link>
            ))}
            <span className="ml-2">{login}</span>
          </nav>
          <details className="relative lg:hidden">
            <summary className="cursor-pointer list-none rounded-md px-3 py-2 text-2xl text-white">☰</summary>
            <div className="absolute right-0 mt-2 flex w-60 flex-col rounded-xl bg-slate-900 p-2 shadow-xl">
              {NAV.map(([href, label]) => (
                <Link key={href} href={href} className="rounded-md px-3 py-2 hover:bg-slate-800">{label}</Link>
              ))}
              <div className="p-2">{login}</div>
            </div>
          </details>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-slate-900 py-10 text-sm text-slate-400 print:hidden">
        <div className="container-site grid gap-6 md:grid-cols-3">
          <div>
            <div className="mb-2 font-semibold text-white">HÜPER OPTIK VIỆT NAM</div>
            <p>{s.companyName}<br />{s.companyAddress}<br />Hotline: {s.hotline}{s.email && <><br />{s.email}</>}</p>
          </div>
          <div>
            <div className="mb-2 font-semibold text-white">Dịch vụ</div>
            <p className="flex flex-col gap-1"><Link href="/bang-gia">Bảng giá</Link><Link href="/bao-gia">Xây dựng báo giá</Link><Link href="/bao-hanh">Kiểm tra bảo hành</Link></p>
          </div>
          <div>
            <div className="mb-2 font-semibold text-white">Đối tác</div>
            <p className="flex flex-col gap-1"><Link href="/dai-ly">Hệ thống đại lý</Link><Link href="/login">Đại lý đăng nhập</Link></p>
          </div>
        </div>
        <p className="container-site mt-8 text-xs text-slate-500">Hüper Optik™ là thương hiệu của Eastman Chemical Company hoặc công ty con.</p>
      </footer>
    </div>
  );
}
