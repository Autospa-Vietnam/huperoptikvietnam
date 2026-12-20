import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { changePasswordAction, createUserAction, updateUserAction } from "@/app/actions/admin";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { PasswordInput } from "@/components/password-input";
import { Badge, PageHeader } from "@/components/ui";

export default async function AccountPage() {
  const user = await requireUser();
  const office = user.role === "ADMIN" ? await db.user.findMany({ where: { dealerId: null }, orderBy: { createdAt: "asc" } }) : [];
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Tài khoản" />
      <div className="card">
        <h2 className="mb-3 font-semibold">Đổi mật khẩu</h2>
        <ActionForm action={changePasswordAction} className="grid gap-3 sm:grid-cols-3">
          <div><label className="label">Mật khẩu hiện tại</label><PasswordInput name="current" required autoComplete="current-password" /></div>
          <div><label className="label">Mật khẩu mới</label><PasswordInput name="password" required autoComplete="new-password" /></div>
          <div><label className="label">Nhập lại</label><PasswordInput name="password2" required autoComplete="new-password" /></div>
          <div><SubmitButton>Đổi mật khẩu</SubmitButton></div>
        </ActionForm>
      </div>
      {user.role === "ADMIN" && (
        <div className="card">
          <h2 className="mb-3 font-semibold">Tài khoản nhà phân phối</h2>
          <p className="mb-3 text-sm text-slate-500">Quản trị: toàn quyền. Nhân viên: kích hoạt / tra bảo hành, xử lý báo giá; không sửa giá và đại lý. Tài khoản đại lý tạo trong trang từng đại lý.</p>
          <div className="mb-4 space-y-2">
            {office.map((u) => (
              <ActionForm key={u.id} action={updateUserAction} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-2">
                <input type="hidden" name="id" value={u.id} />
                <div className="min-w-48 flex-1 text-sm"><b>{u.name}</b> · {u.email} <Badge tone={u.role === "ADMIN" ? "blue" : "slate"}>{u.role === "ADMIN" ? "Quản trị" : "Nhân viên"}</Badge> {!u.active && <Badge tone="red">Khoá</Badge>}</div>
                <div className="w-48"><PasswordInput name="password" placeholder="Mật khẩu mới (nếu đổi)" autoComplete="new-password" /></div>
                <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="active" defaultChecked={u.active} /> Hoạt động</label>
                <SubmitButton className="btn-secondary">Lưu</SubmitButton>
              </ActionForm>
            ))}
          </div>
          <ActionForm action={createUserAction} className="grid gap-3 sm:grid-cols-5">
            <div><label className="label">Họ tên</label><input className="input" name="name" required /></div>
            <div><label className="label">Tên đăng nhập</label><input className="input" name="email" required /></div>
            <div><label className="label">Mật khẩu</label><PasswordInput name="password" required autoComplete="new-password" /></div>
            <div><label className="label">Vai trò</label><select className="input" name="role"><option value="STAFF">Nhân viên</option><option value="ADMIN">Quản trị</option></select></div>
            <div className="self-end"><SubmitButton>Tạo</SubmitButton></div>
          </ActionForm>
        </div>
      )}
    </div>
  );
}
