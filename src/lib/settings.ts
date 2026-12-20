import "server-only";
import { db } from "@/lib/db";

export type Settings = {
  vatRate: number;
  companyName: string;
  companyAddress: string;
  hotline: string;
  email: string;
  quoteValidDays: number;
};

export async function getSettings(): Promise<Settings> {
  const rows = await db.appSetting.findMany();
  const m = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    vatRate: Number(m.vatRate ?? 10),
    companyName: m.companyName ?? "",
    companyAddress: m.companyAddress ?? "",
    hotline: m.hotline ?? "",
    email: m.email ?? "",
    quoteValidDays: Number(m.quoteValidDays ?? 30),
  };
}
