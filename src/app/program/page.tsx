import type { Metadata } from "next";
import { getSql } from "@/lib/db";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import ProgramView, { type ProgramEntry } from "@/components/program-view";

export const metadata: Metadata = {
  title: "Program",
  description: "ELİS “SORGULAMA” ÇALIŞTAYI 2027 etkinlik programı.",
};
export const dynamic = "force-dynamic";

async function getSchedule(): Promise<ProgramEntry[]> {
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT id, day_number, start_time, end_time, title, category, details
      FROM event_schedule
      WHERE visible = true
      ORDER BY day_number, sort_order, start_time
    `;
    return rows.map((row) => ({
      id: String(row.id),
      day: Number(row.day_number),
      start: String(row.start_time),
      end: String(row.end_time),
      title: String(row.title),
      category: String(row.category),
      details: String(row.details),
    }));
  } catch (error) {
    console.error("Program yüklenemedi.", error);
    return [];
  }
}

export default async function ProgramPage() {
  const schedule = await getSchedule();

  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container-narrow">
          <header className="page-header">
            <span className="eyebrow">Program</span>
            <h1>Etkinlik Akışı</h1>
            <p className="page-lead">
              Günlere ve oturumlara göre güncel çalıştay takvimi. Kesinleşen oturumlar doğrudan burada yayımlanır.
            </p>
          </header>

          <ProgramView schedule={schedule} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
