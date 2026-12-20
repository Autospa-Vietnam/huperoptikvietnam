import Link from "next/link";
import { redirect } from "next/navigation";
import { countUsableUsers, getCurrentUser } from "@/lib/auth";
import { loginAction } from "@/app/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { PasswordInput } from "@/components/password-input";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/quan-tri");
  if ((await countUsableUsers()) === 0) redirect("/setup");
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="card w-full max-w-sm">
        <div className="mb-6 text-center">
          <Link href="/" className="text-xl font-bold tracking-widest"><span className="text-red-600">HÜPER</span> OPTIK</Link>
          <div className="text-sm text-slate-500">Đăng nhập đại lý / nhà phân phối</div>
        </div>
        <ActionForm action={loginAction} className="space-y-4">
          <div>
            <label className="label" htmlFor="email">Tên đăng nhập (email)</label>
            <input className="input" id="email" name="email" autoComplete="username" required />
          </div>
          <div>
            <label className="label" htmlFor="password">Mật khẩu</label>
            <PasswordInput className="input" id="password" name="password" autoComplete="current-password" required />
          </div>
          <SubmitButton className="btn-primary w-full">Đăng nhập</SubmitButton>
        </ActionForm>
      </div>
    </main>
  );
}
