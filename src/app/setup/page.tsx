import { redirect } from "next/navigation";
import { countUsableUsers } from "@/lib/auth";
import { setupAdminAction } from "@/app/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { PasswordInput } from "@/components/password-input";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  if ((await countUsableUsers()) > 0) redirect("/login");
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="card w-full max-w-sm">
        <div className="mb-2 text-xl font-bold tracking-widest"><span className="text-red-600">HÜPER</span> OPTIK</div>
        <h1 className="mb-4 font-semibold">Tạo tài khoản quản trị đầu tiên</h1>
        <ActionForm action={setupAdminAction} className="space-y-3">
          <div><label className="label">Họ tên</label><input className="input" name="name" required /></div>
          <div><label className="label">Email đăng nhập</label><input className="input" name="email" type="email" autoComplete="username" required /></div>
          <div><label className="label">Mật khẩu (≥ 8 ký tự)</label><PasswordInput className="input" name="password" autoComplete="new-password" required /></div>
          <div><label className="label">Nhập lại mật khẩu</label><PasswordInput className="input" name="password2" autoComplete="new-password" required /></div>
          <SubmitButton className="btn-primary w-full">Tạo tài khoản</SubmitButton>
        </ActionForm>
      </div>
    </main>
  );
}
