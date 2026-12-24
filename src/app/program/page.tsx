import type { Metadata } from "next";
import { getSql } from "@/lib/db";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import PrintButton from "@/components/print-button";

export const metadata: Metadata = { title: "Etkinlik Programı | ELİS ULUSAL FORUM", description: "ELİS ULUSAL FORUM 2027 etkinlik programı." };
export const dynamic = "force-dynamic";
type Entry = { id: string; day: number; start: string; end: string; title: string; category: string; details: string };
async function getSchedule(): Promise<Entry[]> {
  try {
    const sql = getSql();
    const rows = await sql`SELECT id, day_number, start_time, end_time, title, category, details FROM event_schedule WHERE visible = true ORDER BY day_number, sort_order, start_time`;
    return rows.map(row => ({ id: String(row.id), day: Number(row.day_number), start: String(row.start_time), end: String(row.end_time), title: String(row.title), category: String(row.category), details: String(row.details) }));
  } catch (error) { console.error("Program yüklenemedi.", error); return []; }
}
const days = ["Birinci gün", "İkinci gün", "Üçüncü gün"];
const categoryLabels: Record<string,string> = { opening: "Açılış", conference: "Konferans", committee: "Komisyon çalışması", meal: "Yemek", break: "Mola", closing: "Kapanış", other: "Diğer" };
export default async function ProgramPage() {
  const schedule = await getSchedule();
  return <><SiteHeader /><main className="section-wrap page-hero program-page euro-arch-section"><div className="section-label"><span>ELİS ULUSAL FORUM 2027</span><span>ETKİNLİK AKIŞI</span></div><div className="page-heading"><div><p className="eyebrow">PROGRAM</p><h1>Üç gün,<br/><span>akademik tartışma.</span></h1></div><p className="page-heading-copy">Kesinleşen oturumlar burada yayımlanır. Saat veya konuşmacı bilgisi açıklanmadıysa bu alanda gösterilmez.</p></div><PrintButton />{days.map((day, index) => { const entries = schedule.filter(item => item.day === index + 1); return <section className="program-day" key={day}><h2>{day}</h2>{entries.length ? <div className="program-list">{entries.map(item => <article className="program-item" key={item.id}><time>{item.start}{item.end ? `–${item.end}` : ""}</time><div><h3>{item.title}</h3>{item.details && <p>{item.details}</p>}</div><span>{categoryLabels[item.category]||categoryLabels.other}</span></article>)}</div> : <p className="program-empty">Bu günün programı henüz açıklanmadı.</p>}</section>; })}</main><SiteFooter /></>;
}
