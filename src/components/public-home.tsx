"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";

const TARGET_DATE = new Date("2027-06-23T09:00:00+03:00").getTime();

function useCountdown() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    ready: false,
  });

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, TARGET_DATE - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds, ready: true });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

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
    title: "Komisyonlar",
    desc: "9 akademik komite, konular ve başkanlar.",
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

export default function PublicHome() {
  const { site } = usePublicSiteData();
  const countdown = useCountdown();

  return (
    <>
      <SiteHeader />

      <main>
        <div className="app-container">
          {/* Hero */}
          <section className="home-hero">
            <span className="eyebrow">2027 Teması · Europe</span>
            <h1 className="display-title">ELİS ULUSAL FORUM</h1>
            <p className="page-lead">
              Gençleri akademik tartışma, araştırma, diplomasi, müzakere ve fikir üretimi etrafında bir araya getiren ulusal forum.
            </p>

            <div className="home-meta-row">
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

            {/* Countdown */}
            <div className="countdown-strip" aria-label="Etkinliğe kalan süre">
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

            {/* Primary Actions */}
            <div className="home-actions">
              <Link href="/basvuru/delege" className="btn btn-primary">
                Delege Başvurusu
              </Link>
              <Link href="/basvuru/ekip" className="btn btn-secondary">
                Ekip Başvurusu
              </Link>
            </div>
          </section>

          {/* Compact Stats */}
          <section className="stats-strip" aria-label="Organizasyon istatistikleri">
            <div className="stat-cell">
              <span className="stat-value">300+</span>
              <span className="stat-caption">Delege</span>
            </div>
            <div className="stat-cell">
              <span className="stat-value">100</span>
              <span className="stat-caption">Organizasyon Ekibi</span>
            </div>
            <div className="stat-cell">
              <span className="stat-value">{site.commissions.length || 9}</span>
              <span className="stat-caption">Akademik Komite</span>
            </div>
            <div className="stat-cell">
              <span className="stat-value">{site.settings.eventDurationDays || 3}</span>
              <span className="stat-caption">Gün</span>
            </div>
          </section>

          {/* Clean Navigation Grid to Independent Pages */}
          <section className="section-block">
            <h2 className="section-heading">Keşfet</h2>
            <p className="section-desc">Forumun tüm bölümlerine hızlıca ulaşın.</p>
            <div className="quick-links-grid">
              {quickLinks.map((item) => (
                <Link key={item.href} href={item.href} className="quick-link-cell">
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                  <span>Görüntüle →</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
