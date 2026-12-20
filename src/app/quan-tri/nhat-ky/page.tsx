import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { PageHeader } from "@/components/ui";

export default async function LogPage() {
  await requireAdmin();
  const logs = await db.auditLog.findMany({ orderBy: { at: "desc" }, take: 300 });
  return (
    <div>
      <PageHeader title="Nhật ký thao tác" subtitle="300 thao tác gần nhất" />
      <div className="card">
        <table className="table">
          <thead><tr><th>Thời gian</th><th>Người thực hiện</th><th>Thao tác</th></tr></thead>
          <tbody>
            {logs.map((l) => <tr key={l.id}><td className="whitespace-nowrap">{formatDateTime(l.at)}</td><td>{l.actor}</td><td>{l.action}</td></tr>)}
          </tbody>
        </table>
      </div>
    </div>
  );
}
