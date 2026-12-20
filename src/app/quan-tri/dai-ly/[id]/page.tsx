import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { createUserAction, saveDealerPermissionAction, toggleDealerActiveAction, updateUserAction } from "@/app/actions/admin";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { PasswordInput } from "@/components/password-input";
import { DealerForm } from "@/components/dealer-form";
import { Badge, PageHeader } from "@/components/ui";

export default async function DealerDetailPage({ params }: PageProps<"/quan-tri/dai-ly/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [d, series, used] = await Promise.all([
    db.dealer.findUnique({ where: { id }, include: { users: { orderBy: { createdAt: "asc" } } } }),
    db.filmSeries.findMany({ orderBy: { sortOrder: "asc" } }),
    db.warranty.count({ where: { dealerId: id, status: "ACTIVE" } }),
  ]);
  if (!d) notFound();
  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title={`${d.code} · ${d.name}`}
        subtitle={d.active ? "Đang hoạt động" : "Đã khoá: tài khoản đại lý không đăng nhập được, ẩn khỏi website"}
        actions={
          <form action={toggleDealerActiveAction}>
            <input type="hidden" name="id" value={d.id} />
            <button className={d.active ? "btn border border-red-300 bg-white text-red-700 hover:bg-red-50" : "btn-primary"}>{d.active ? "Khoá đại lý" : "Mở khoá"}</button>
          </form>
        }
      />

      <div className="card border-l-4 border-l-red-600">
        <h2 className="mb-1 font-semibold">Cấp quyền bảo hành</h2>
        <p className="mb-3 text-sm text-slate-500">Đã kích hoạt {used} bảo hành còn hiệu lực.</p>
        <ActionForm action={saveDealerPermissionAction} className="space-y-3">
          <input type="hidden" name="id" value={d.id} />
          <label className="flex items-center gap-2 font-medium"><input type="checkbox" name="canWarranty" defaultChecked={d.canWarranty} /> Cho phép đại lý kích hoạt bảo hành điện tử</label>
          <div>
            <div className="label">Dòng film được bảo hành</div>
            <div className="flex flex-wrap gap-4">
              {series.map((s) => (
                <label key={s.id} className="flex items-center gap-2 text-sm"><input type="checkbox" name="series" value={s.code} defaultChecked={d.allowedSeries.includes(s.code)} /> {s.name}</label>
              ))}
            </div>
          </div>
          <div className="max-w-xs">
            <label className="label">Hạn mức lượt kích hoạt (để trống = không giới hạn)</label>
            <input className="input" name="quota" type="number" min={0} defaultValue={d.quota ?? ""} />
          </div>
          <SubmitButton>Lưu quyền bảo hành</SubmitButton>
        </ActionForm>
      </div>

      <div className="card">
        <h2 className="mb-3 font-semibold">Tài khoản đăng nhập của đại lý</h2>
        {d.users.length > 0 && (
          <div className="mb-4 space-y-2">
            {d.users.map((u) => (
              <ActionForm key={u.id} action={updateUserAction} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-2">
                <input type="hidden" name="id" value={u.id} />
                <div className="min-w-48 flex-1 text-sm"><b>{u.name}</b> · {u.email} {!u.active && <Badge tone="red">Khoá</Badge>}</div>
                <div className="w-48"><PasswordInput name="password" placeholder="Mật khẩu mới (nếu đổi)" autoComplete="new-password" /></div>
                <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="active" defaultChecked={u.active} /> Hoạt động</label>
                <SubmitButton className="btn-secondary">Lưu</SubmitButton>
              </ActionForm>
            ))}
          </div>
        )}
        <ActionForm action={createUserAction} className="grid gap-3 sm:grid-cols-4">
          <input type="hidden" name="dealerId" value={d.id} />
          <div><label className="label">Họ tên</label><input className="input" name="name" required /></div>
          <div><label className="label">Tên đăng nhập</label><input className="input" name="email" required placeholder="vd: daily.hanoi" /></div>
          <div><label className="label">Mật khẩu (≥ 8 ký tự)</label><PasswordInput name="password" required autoComplete="new-password" /></div>
          <div className="self-end"><SubmitButton>Tạo tài khoản</SubmitButton></div>
        </ActionForm>
      </div>

      <div className="card">
        <h2 className="mb-3 font-semibold">Thông tin đại lý</h2>
        <DealerForm d={d} />
      </div>
    </div>
  );
}
