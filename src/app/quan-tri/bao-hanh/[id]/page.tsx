import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { warrantyInclude } from "@/lib/warranty";
import { revokeWarrantyAction } from "@/app/actions/warranty";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { WarrantyCard } from "@/components/warranty-card";
import { PrintButton } from "@/components/print-button";
import { PageHeader } from "@/components/ui";

export default async function WarrantyDetailPage({ params, searchParams }: PageProps<"/quan-tri/bao-hanh/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const { moi } = await searchParams;
  const w = await db.warranty.findUnique({ where: { id }, include: warrantyInclude });
  if (!w || (user.role === "DEALER" && w.dealerId !== user.dealerId)) notFound();
  return (
    <div className="max-w-3xl">
      <PageHeader title={`Bảo hành ${w.code}`} actions={<PrintButton />} />
      {moi && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800 print:hidden">
          Kích hoạt thành công. Gửi mã <b>{w.code}</b> cho khách; khách tra cứu tại mục Kiểm tra bảo hành bằng mã, biển số hoặc số điện thoại.
        </div>
      )}
      <div className="hidden print:mb-4 print:block">
        <div className="font-bold tracking-widest"><span className="text-red-600">HÜPER</span> OPTIK VIỆT NAM</div>
        <div className="text-lg font-semibold">PHIẾU BẢO HÀNH ĐIỆN TỬ</div>
      </div>
      <WarrantyCard w={w} full />
      {user.role !== "DEALER" && w.status === "ACTIVE" && (
        <div className="card print:hidden">
          <h2 className="mb-2 font-semibold">Huỷ bảo hành</h2>
          <ActionForm action={revokeWarrantyAction} className="flex flex-wrap gap-2">
            <input type="hidden" name="id" value={w.id} />
            <input className="input max-w-md" name="reason" placeholder="Lý do huỷ (bắt buộc)" required maxLength={200} />
            <SubmitButton className="btn border border-red-300 bg-white text-red-700 hover:bg-red-50">Huỷ bảo hành</SubmitButton>
          </ActionForm>
        </div>
      )}
    </div>
  );
}
