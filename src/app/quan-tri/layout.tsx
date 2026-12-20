import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const links: [string, string][] =
    user.role === "DEALER"
      ? [["/quan-tri", "Tổng quan"], ["/quan-tri/bao-hanh/moi", "Kích hoạt bảo hành"], ["/quan-tri/bao-hanh", "Bảo hành đã kích hoạt"], ["/quan-tri/bao-gia", "Yêu cầu báo giá"], ["/quan-tri/tai-khoan", "Đổi mật khẩu"]]
      : [
          ["/quan-tri", "Tổng quan"],
          ["/quan-tri/bao-hanh/moi", "Kích hoạt bảo hành"],
          ["/quan-tri/bao-hanh", "Bảo hành"],
          ["/quan-tri/bao-gia", "Yêu cầu báo giá"],
          ...(user.role === "ADMIN"
            ? ([
                ["/quan-tri/dai-ly", "Đại lý & phân quyền"],
                ["/quan-tri/bang-gia", "Bảng giá & VAT"],
                ["/quan-tri/san-pham", "Sản phẩm film"],
                ["/quan-tri/xe", "Danh mục xe"],
                ["/quan-tri/nhat-ky", "Nhật ký"],
              ] as [string, string][])
            : []),
          ["/quan-tri/tai-khoan", "Tài khoản"],
        ];
  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="border-b border-slate-200 bg-white p-4 md:min-h-screen md:w-60 md:border-r md:border-b-0 print:hidden">
        <Link href="/" className="block font-bold tracking-widest"><span className="text-red-600">HÜPER</span> OPTIK</Link>
        <div className="mb-4 text-xs text-slate-500">{user.dealerName ?? (user.role === "ADMIN" ? "Nhà phân phối · Quản trị" : "Nhà phân phối · Nhân viên")}</div>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-lg px-3 py-2 text-sm whitespace-nowrap text-slate-700 hover:bg-slate-100">{label}</Link>
          ))}
        </nav>
        <div className="mt-4 border-t border-slate-100 pt-4 text-sm">
          <div className="font-medium">{user.name}</div>
          <div className="mb-2 text-xs text-slate-500">{user.email}</div>
          <form action={logoutAction}><button className="text-sm text-slate-500 hover:text-red-600">Đăng xuất</button></form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-3 md:p-8 print:p-0">{children}</main>
    </div>
  );
}
