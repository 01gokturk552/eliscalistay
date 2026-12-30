"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";

const DEFAULT_TARGET = new Date("2027-10-02T09:00:00+03:00").getTime();

const TR_MONTHS: Record<string, number> = {
  ocak: 0,
  şubat: 1,
  subat: 1,
  mart: 2,
  nisan: 3,
  mayıs: 4,
  mayis: 4,
  haziran: 5,
  temmuz: 6,
  ağustos: 7,
  agustos: 7,
  eylül: 8,
  eylul: 8,
  ekim: 9,
  kasım: 10,
  kasim: 10,
  aralık: 11,
  aralik: 11,
};

function parseEventTimestamp(eventDateStr?: string): number {
  if (!eventDateStr) return DEFAULT_TARGET;
  const match = eventDateStr
    .toLocaleLowerCase("tr-TR")
    .match(/(\d{1,2})\s*(?:[-–]\s*\d{1,2}\s*)?([a-zçğıöşü]+)\s*(\d{4})/);
  if (!match) return DEFAULT_TARGET;
  const day = Number(match[1]);
  const month = TR_MONTHS[match[2]];
  const year = Number(match[3]);
  if (!day || month === undefined || !year) return DEFAULT_TARGET;
  const parsed = new Date(year, month, day, 9, 0, 0).getTime();
  return Number.isNaN(parsed) ? DEFAULT_TARGET : parsed;
}

function useCountdown(targetMs: number) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    ready: false,
  });

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, targetMs - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        ready: true,
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetMs]);

  return timeLeft;
}

const quickLinks = [
  {
    href: "/hakkimizda",
    title: "Hakkımızda",
    desc: "Biz kimiz, ne amaçlıyoruz, vizyon ve misyon.",
    badge: "✨",
    tone: "tile-sky",
  },
  {
    href: "/program",
    title: "Program",
    desc: "2 günlük etkinlik takvimi ve oturum akışı.",
    badge: "📅",
    tone: "tile-white",
  },
  {
    href: "/komisyonlar",
    title: "Komiteler",
    desc: "Akademik komiteler, kapaklar ve gündem başlıkları.",
    badge: "🧩",
    tone: "tile-navy",
  },
  {
    href: "/ekip",
    title: "Ekibimiz",
    desc: "Yönetim ve organizasyon ekibi üyeleri.",
    badge: "🙌",
    tone: "tile-blue",
  },
  {
    href: "/anagossip",
    title: "AnaGossipKutusu",
    desc: "Moderasyonlu, anonim etkinlik paylaşım alanı.",
    badge: "💬",
    tone: "tile-white",
  },
  {
    href: "/feedback",
    title: "Feedback",
    desc: "Etkinliği puanla, öneri ve şikâyetlerini ilet.",
    badge: "⭐",
    tone: "tile-sky",
  },
];

import {
  formatAnnouncementDate,
  getAnnouncementExcerpt,
  isRecentAnnouncement,
} from "@/lib/announcements";
import { isApplicationTypeOpen } from "@/lib/application-controls";

export default function PublicHome() {
  const { site, siteLoading } = usePublicSiteData();
  const delegateOpen = !siteLoading && isApplicationTypeOpen(site.settings, "delegate");
  const teamOpen = !siteLoading && isApplicationTypeOpen(site.settings, "team");
  const targetMs = useMemo(
    () => parseEventTimestamp(site.settings.eventDate),
    [site.settings.eventDate],
  );
  const countdown = useCountdown(targetMs);

  const homeAnnouncements = useMemo(() => {
    return site.announcements
      .filter((item) =>
        Array.isArray(item.categories) ? item.categories.includes("genel") : true,
      )
      .sort((a, b) => {
        const tA = new Date(a.publishedAt || a.createdAt).getTime() || 0;
        const tB = new Date(b.publishedAt || b.createdAt).getTime() || 0;
        return tB - tA;
      })
      .slice(0, 4);
  }, [site.announcements]);

  const durationDays = site.settings.eventDurationDays || 2;
  const eventDateText = site.settings.eventDate || "2–3 Ekim 2027";
  const venueText = site.settings.venue || "Yakında";

  return (
    <>
      <SiteHeader />

      <main className="home-page-shell">
        <div className="app-container home-foreground pop-zine-home">
          {/* 1. Asimetrik Açık Sahne — Heykel arkadan nefes alır */}
          <section className="zine-hero-stage">
            <div className="zine-hero-left">
              <div className="zine-sticker-row">
                <span className="eyebrow eyebrow-accent zine-tilt-left">
                  2027 Teması · Sorgulama
                </span>
                <span className="zine-mini-badge">✦ {durationDays} Gün</span>
              </div>

              <h1 className="brand-display-title zine-display-title">
                <span className="brand-display-main">ELİS</span>
                <span className="brand-display-sub">ÇALIŞTAY</span>
              </h1>

              <p className="zine-lead-pill">
                Tartışma, araştırma, yeni fikirler ve eğlenceli etkinliklerle dolu{" "}
                <strong>{durationDays} günlük</strong> gençlik çalıştayı.
              </p>

              <div className="home-actions zine-actions">
                {delegateOpen ? (
                  <Link href="/basvuru/delege" className="btn btn-primary btn-arrow">
                    <span>Delege Başvurusu</span>
                    <span className="btn-arrow-icon" aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <span className="btn is-closed" aria-disabled="true">
                    <span>{siteLoading ? "Delege Başvurusu" : "Delege Başvurusu (Kapalı)"}</span>
                  </span>
                )}
                {teamOpen ? (
                  <Link href="/basvuru/ekip" className="btn btn-secondary btn-arrow">
                    <span>Ekip Başvurusu</span>
                    <span className="btn-arrow-icon" aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <span className="btn is-closed" aria-disabled="true">
                    <span>{siteLoading ? "Ekip Başvurusu" : "Ekip Başvurusu (Kapalı)"}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Sağ: Festival Bileti Tarzı Yüzen Geri Sayım Kartı */}
            <aside className="zine-ticket-card" aria-label="Etkinlik bileti ve geri sayım">
              <div className="zine-ticket-tape" aria-hidden="true" />
              <div className="zine-ticket-top">
                <span className="zine-ticket-kicker">GERİ SAYIM</span>
                <span className="zine-ticket-year">2027</span>
              </div>

              <div className="zine-countdown-grid" aria-label="Etkinliğe kalan süre">
                <div className="zine-cd-cell">
                  <span className="zine-cd-num">
                    {countdown.ready ? String(countdown.days).padStart(2, "0") : "—"}
                  </span>
                  <span className="zine-cd-lbl">Gün</span>
                </div>
                <div className="zine-cd-cell">
                  <span className="zine-cd-num">
                    {countdown.ready ? String(countdown.hours).padStart(2, "0") : "—"}
                  </span>
                  <span className="zine-cd-lbl">Saat</span>
                </div>
                <div className="zine-cd-cell">
                  <span className="zine-cd-num">
                    {countdown.ready ? String(countdown.minutes).padStart(2, "0") : "—"}
                  </span>
                  <span className="zine-cd-lbl">Dk</span>
                </div>
                <div className="zine-cd-cell">
                  <span className="zine-cd-num">
                    {countdown.ready ? String(countdown.seconds).padStart(2, "0") : "—"}
                  </span>
                  <span className="zine-cd-lbl">Sn</span>
                </div>
              </div>

              <div className="zine-ticket-divider" aria-hidden="true" />

              <div className="zine-ticket-meta">
                <div className="zine-ticket-stub">
                  <span className="zine-stub-lbl">📅 Tarih</span>
                  <strong>{eventDateText}</strong>
                </div>
                <div className="zine-ticket-stub">
                  <span className="zine-stub-lbl">📍 Konum</span>
                  <strong>{venueText}</strong>
                </div>
                <div className="zine-ticket-stub">
                  <span className="zine-stub-lbl">⏳ Süre</span>
                  <strong>{durationDays} Gün</strong>
                </div>
              </div>
            </aside>
          </section>

          {/* 2. Eğik Kayan Festival Şeridi */}
          <div className="zine-marquee-wrap" aria-hidden="true">
            <div className="zine-marquee-track">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div key={idx} className="zine-marquee-group">
                  <span>✦ ELİS ÇALIŞTAY 2027</span>
                  <span>• TEMA: SORGULAMA</span>
                  <span>• {eventDateText.toUpperCase()}</span>
                  <span>• {durationDays} GÜN DOLU DOLU</span>
                  <span>• KONUM: {venueText.toUpperCase()}</span>
                  <span>• 300+ DELEGE</span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Eğlenceli Açılı Oyuncak İstatistik Sticker'ları */}
          <section className="zine-stats-scatter" aria-label="Organizasyon istatistikleri">
            <div className="zine-stat-sticker tone-blue tilt-a">
              <span className="bento-stat-num">300+</span>
              <span className="bento-stat-lbl">Delege</span>
              <span className="bento-stat-sub">Türkiye genelinden</span>
            </div>
            <div className="zine-stat-sticker tone-navy tilt-b">
              <span className="bento-stat-num">100</span>
              <span className="bento-stat-lbl">Ekip Üyesi</span>
              <span className="bento-stat-sub">Organizasyon & saha</span>
            </div>
            <div className="zine-stat-sticker tone-sky tilt-c">
              <span className="bento-stat-num">{site.commissions.length || 9}</span>
              <span className="bento-stat-lbl">Komite</span>
              <span className="bento-stat-sub">Farklı gündem başlıkları</span>
            </div>
            <div className="zine-stat-sticker tone-white tilt-d">
              <span className="bento-stat-num">{durationDays}</span>
              <span className="bento-stat-lbl">Gün</span>
              <span className="bento-stat-sub">Dolu dolu program</span>
            </div>
          </section>

          {/* 4. Scrapbook Alt Grid: Sol İğneli Duyuru Panosu + Sağ Renkli Keşfet Kartları */}
          <div className="zine-collage-grid">
            <aside className="home-announcements-panel zine-board-card" aria-label="Duyurular">
              <div className="zine-board-pin" aria-hidden="true">📌</div>
              <div className="home-announcements-header">
                <h2 className="home-announcements-title">Duyurular</h2>
                <span className="home-announcements-count">
                  {homeAnnouncements.length > 0 ? `${homeAnnouncements.length} güncel` : "—"}
                </span>
              </div>

              {homeAnnouncements.length > 0 ? (
                <div className="home-announcements-list">
                  {homeAnnouncements.map((item) => {
                    const displayDate = formatAnnouncementDate(item.publishedAt || item.createdAt);
                    const isNew = isRecentAnnouncement(item.publishedAt || item.createdAt);
                    return (
                      <Link
                        key={item.id}
                        href={`/duyurular?kategori=genel&id=${encodeURIComponent(item.id)}`}
                        className="home-announcement-item"
                      >
                        <div className="home-announcement-top">
                          <h3>{item.title}</h3>
                          {isNew && <span className="announcement-new-badge">YENİ</span>}
                        </div>
                        <p className="home-announcement-excerpt">
                          {getAnnouncementExcerpt(item.summary, item.body, 96)}
                        </p>
                        {displayDate && (
                          <span className="home-announcement-date">{displayDate}</span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <p className="home-announcements-empty">
                  Henüz yayımlanmış duyuru bulunmuyor.
                </p>
              )}

              <Link href="/duyurular" className="home-announcements-footer">
                <span>Tüm Duyuruları Gör</span>
                <span aria-hidden="true">→</span>
              </Link>
            </aside>

            <section className="zine-explore-zone">
              <div className="zine-explore-head">
                <span className="eyebrow zine-tilt-right">Keşfet</span>
                <h2 className="section-heading">Çalıştay Bölümleri</h2>
                <p className="section-desc">Tüm sayfalara ve etkinlik araçlarına tek noktadan atla.</p>
              </div>
              <div className="zine-tiles-grid">
                {quickLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`zine-tile ${item.tone}`}
                  >
                    <div className="zine-tile-top">
                      <span className="zine-tile-emoji" aria-hidden="true">{item.badge}</span>
                      <span className="zine-tile-arrow" aria-hidden="true">↗</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
