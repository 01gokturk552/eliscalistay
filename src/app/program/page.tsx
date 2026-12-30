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
        <div className="app-container inner-bento-page">
          <section className="inner-hero-split">
            <div className="inner-hero-copy">
              <span className="eyebrow eyebrow-accent">Program</span>
              <h1>2 Günlük Etkinlik Akışı</h1>
              <p className="page-lead">
                Günlere ve oturumlara göre güncel çalıştay takvimi. Admin panelden eklenen kesinleşmiş oturumlar doğrudan burada yayımlanır.
              </p>
            </div>
            <aside className="inner-poster-card tone-blue" aria-label="Program özeti">
              <span className="inner-poster-badge">Tarih & Süre</span>
              <h2>2–3 Ekim 2027</h2>
              <p>Toplam 2 gün boyunca açılış, komite oturumları, atölyeler ve kapanış töreni.</p>
              <div className="inner-poster-chips">
                <span>1. Gün · 2 Ekim</span>
                <span>2. Gün · 3 Ekim</span>
                <span>Mekân: Yakında</span>
              </div>
            </aside>
          </section>

          <section className="inner-cards-3" aria-label="Genel etkinlik aşamaları">
            <div className="inner-sticker-card tone-white">
              <div className="inner-card-top">
                <span className="row-index">01</span>
                <span>🎟️</span>
              </div>
              <h2>Giriş & Açılış</h2>
              <p>QR kodlu hızlı kayıt kontrolü, yaka kartı teslimi ve açılış oturumu.</p>
            </div>
            <div className="inner-sticker-card tone-sky">
              <div className="inner-card-top">
                <span className="row-index">02</span>
                <span>🧩</span>
              </div>
              <h2>Komite Oturumları</h2>
              <p>9 akademik masada derinlemesine tartışma, raporlama ve çözüm üretimi.</p>
            </div>
            <div className="inner-sticker-card tone-navy">
              <div className="inner-card-top">
                <span className="row-index">03</span>
                <span>🏅</span>
              </div>
              <h2>Kapanış & Sertifika</h2>
              <p>Genel kurul sunumları, doğrulamalı katılım sertifikaları ve vedalaşma.</p>
            </div>
          </section>

          <section className="zine-section-card">
            <ProgramView schedule={schedule} />
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
