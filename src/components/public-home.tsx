"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";

const DEFAULT_TARGET = new Date("2027-06-23T09:00:00+03:00").getTime();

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
  },
  {
    href: "/program",
    title: "Program",
    desc: "Günlere ve oturumlara göre etkinlik takvimi.",
  },
  {
    href: "/komisyonlar",
    title: "Komiteler",
    desc: "9 akademik komite, kapaklar ve gündem başlıkları.",
  },
  {
    href: "/ekip",
    title: "Ekibimiz",
    desc: "Yönetim ve organizasyon ekibi üyeleri.",
  },
  {
    href: "/anagossip",
    title: "AnaGossipKutusu",
    desc: "Moderasyonlu, anonim etkinlik paylaşım alanı.",
  },
  {
    href: "/feedback",
    title: "Feedback",
    desc: "Etkinliği puanla, öneri ve şikâyetlerini ilet.",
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

  return (
    <>
      <SiteHeader />

      <main className="home-page-shell">
        <div className="app-container home-foreground bento-home">
          {/* 1. Tam Genişlik Odaklı Hero Banner */}
          <section className="home-hero bento-hero">
            <span className="eyebrow eyebrow-accent">2027 Teması · Sorgulama</span>

            <h1 className="brand-display-title bento-hero-title">
              <span className="brand-display-main">ELİS</span>
              <span className="brand-display-sub">ÇALIŞTAY</span>
            </h1>

            <p className="page-lead bento-hero-lead">
              Tartışma, araştırma, yeni fikirler ve eğlenceli etkinliklerle dolu 3 günlük gençlik çalıştayı.
            </p>

            <div className="home-actions bento-hero-actions">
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

            <div className="home-meta-row bento-hero-meta">
              <div className="meta-item">
                <span className="meta-label">Tarih</span>
                <span className="meta-value">{site.settings.eventDate || "23–25 Haziran 2027"}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Konum</span>
                <span className="meta-value">{site.settings.venue || "İstanbul, Türkiye"}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Süre</span>
                <span className="meta-value">{site.settings.eventDurationDays || 3} Gün</span>
              </div>
            </div>

            <div className="countdown-strip bento-countdown" aria-label="Etkinliğe kalan süre">
              <div className="countdown-cell">
                <div className="countdown-num">
                  {countdown.ready ? String(countdown.days).padStart(2, "0") : "—"}
                </div>
                <div className="countdown-lbl">Gün</div>
              </div>
              <div className="countdown-cell">
                <div className="countdown-num">
                  {countdown.ready ? String(countdown.hours).padStart(2, "0") : "—"}
                </div>
                <div className="countdown-lbl">Saat</div>
              </div>
              <div className="countdown-cell">
                <div className="countdown-num">
                  {countdown.ready ? String(countdown.minutes).padStart(2, "0") : "—"}
                </div>
                <div className="countdown-lbl">Dakika</div>
              </div>
              <div className="countdown-cell">
                <div className="countdown-num">
                  {countdown.ready ? String(countdown.seconds).padStart(2, "0") : "—"}
                </div>
                <div className="countdown-lbl">Saniye</div>
              </div>
            </div>
          </section>

          {/* 2. Dörtlü Renkli Bento İstatistik Şeridi */}
          <section className="bento-stats-row" aria-label="Organizasyon istatistikleri">
            <div className="bento-stat-card tone-blue">
              <span className="bento-stat-num">300+</span>
              <span className="bento-stat-lbl">Delege</span>
              <span className="bento-stat-sub">Türkiye genelinden</span>
            </div>
            <div className="bento-stat-card tone-navy">
              <span className="bento-stat-num">100</span>
              <span className="bento-stat-lbl">Ekip Üyesi</span>
              <span className="bento-stat-sub">Organizasyon & saha</span>
            </div>
            <div className="bento-stat-card tone-sky">
              <span className="bento-stat-num">{site.commissions.length || 9}</span>
              <span className="bento-stat-lbl">Komite</span>
              <span className="bento-stat-sub">Farklı gündem başlıkları</span>
            </div>
            <div className="bento-stat-card tone-white">
              <span className="bento-stat-num">{site.settings.eventDurationDays || 3}</span>
              <span className="bento-stat-lbl">Gün</span>
              <span className="bento-stat-sub">Dolu dolu program</span>
            </div>
          </section>

          {/* 3. Alt Bölümler: Sol Bento Keşfet Grid'i + Sağ Duyurular Panosu */}
          <div className="bento-split-grid">
            <section className="section-block bento-explore">
              <span className="eyebrow">Keşfet</span>
              <h2 className="section-heading">Çalıştay Bölümleri</h2>
              <p className="section-desc">Tüm sayfalara ve etkinlik araçlarına tek noktadan ulaşın.</p>
              <div className="quick-links-grid bento-quick-grid">
                {quickLinks.map((item) => (
                  <Link key={item.href} href={item.href} className="quick-link-cell">
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.desc}</p>
                    </div>
                    <span className="quick-link-arrow">Görüntüle →</span>
                  </Link>
                ))}
              </div>
            </section>

            <aside className="home-announcements-panel bento-announcements" aria-label="Duyurular">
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
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
