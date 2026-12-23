"use client";

import Link from "next/link";
import Image from "next/image";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  CarouselControls,
  PersonCarousel,
  scrollCarousel,
} from "@/components/people-carousel";
import { usePublicSiteData } from "@/components/use-public-site";
import type { PublicSiteData } from "@/lib/content-types";
import { useEffect } from "react";

function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );

    document.querySelectorAll(".reveal-on-scroll, .reveal-fade, .reveal-scale, .reveal-slide-left, .reveal-slide-right, .commission-grid, .application-type-grid, .about-info-grid, .contact-info-grid").forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);
}

function AnnouncementsPhone({
  announcements,
  activities,
  siteError,
}: {
  announcements: PublicSiteData["announcements"];
  activities: PublicSiteData["activities"];
  siteError: string;
}) {
  return (
    <aside className="phone-stage" aria-label="ELİS ULUSAL FORUM duyuruları">
      <div className="phone-glow" aria-hidden="true" />
      <div className="iphone">
        <div className="iphone-screen">
          <div className="dynamic-island" aria-hidden="true" />
          <div className="phone-status-bar">
            <span>9:41</span><span aria-hidden="true">● ▮ ▰</span>
          </div>
          <div className="phone-announcements-header">
            <span className="phone-announcements-title">Duyurular</span>
            <span className="phone-announcements-count">
              {String(announcements.length).padStart(2, "0")}
            </span>
          </div>
          <div className="phone-announcements">
            {siteError ? (
              <p className="phone-announcement-empty" role="status">
                {siteError}
              </p>
            ) : announcements.length === 0 && activities.length === 0 ? (
              <p className="phone-announcement-empty">
                Yeni duyurular burada paylaşılacak.
              </p>
            ) : (
              <>
                {announcements.map((announcement) => (
                  <article className="phone-announcement" key={announcement.id}>
                    <time dateTime={announcement.createdAt}>
                      {new Date(announcement.createdAt).toLocaleDateString(
                        "tr-TR",
                      )}
                    </time>
                    <h3>{announcement.title}</h3>
                    {announcement.authorLabel && (
                      <span className="phone-announcement-author">
                        {announcement.authorLabel}
                      </span>
                    )}
                    <p>{announcement.body}</p>
                  </article>
                ))}
                {activities.map((activity) => (
                  <article className="phone-announcement phone-activity" key={activity.id}>
                    <time dateTime={activity.createdAt}>
                      {new Date(activity.createdAt).toLocaleDateString("tr-TR")}
                    </time>
                    <span className="phone-activity-badge">{activity.action}</span>
                    <p>{activity.description}</p>
                    <small className="phone-activity-actor">
                      {activity.actor}
                      {activity.department ? ` · ${activity.department}` : ""}
                    </small>
                  </article>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
      <p className="phone-caption">
        <span className="live-dot" /> ELİS ULUSAL FORUM'DAN · CANLI DUYURULAR
      </p>
    </aside>
  );
}

export default function PublicHome() {
  const { site, siteError } = usePublicSiteData();
  useScrollReveal();

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="hero home-hero"
          id="anasayfa"
          aria-labelledby="hero-title"
        >
          <div className="european-arch-bg" aria-hidden="true" />
          <div className="hero-topline">
            <span className="eyebrow">
              <span className="live-dot" /> ELİS ULUSAL FORUM 2027
            </span>
            <span className="hero-edition">
              TEMA: <span>EUROPE</span>
            </span>
          </div>
          <div className="hero-main home-hero-main">
            <div className="hero-copy home-hero-copy">
              <p className="hero-kicker">AKADEMİK TARTIŞMA · ARAŞTIRMA · DİPLOMASİ</p>
              <h1 id="hero-title">
                ELİS
                <br /> <span>ULUSAL FORUM</span>
              </h1>
              <p className="hero-description">
                Gençleri akademik tartışma, araştırma, diplomasi, müzakere ve fikir üretimi etrafında bir araya getiren ulusal forum.
              </p>
              <div className="event-details">
                <div className="event-detail">
                  <span>TARİH</span>
                  <strong>{site.settings.eventDate}</strong>
                </div>
                <div className="event-detail">
                  <span>LOKASYON</span>
                  <strong>{site.settings.venue}</strong>
                </div>
                <div className="event-detail"><span>SÜRE</span><strong>{site.settings.eventDurationDays} gün</strong></div>
              </div>
              <div className="hero-actions">
                <Link className="button button-dark" href="/basvuru">
                  Başvuru türlerini gör <span aria-hidden="true">↘</span>
                </Link>
                <Link className="text-link" href="#komisyonlar">
                  Komiteleri keşfet <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
            <div className="hero-art" aria-label="ELİS ULUSAL FORUM Avrupa mimarisi görseli">
              <div className="hero-art-orbit hero-art-orbit-one" />
              <div className="hero-art-orbit hero-art-orbit-two" />
              <span className="hero-art-index">01 — 09</span>
              <Image src="/elis-calistay-logo.png" alt="ELİS ULUSAL FORUM logosu" fill priority sizes="(max-width: 560px) 80vw, 40vw" />
              <span className="hero-art-question">2027</span>
              <p>Europe<br /><em>Akademik</em> Forum</p>
              <span className="hero-art-caption">ULUSAL AKADEMİK FORUM</span>
            </div>
          </div>
          <div className="hero-footer">
            <span className="event-fact">
              <span>TARİH</span>
              <strong>{site.settings.eventDate}</strong>
            </span>
            <span className="event-fact hero-venue-fact">
              <span>MEKÂN</span>
              <strong>{site.settings.venue}</strong>
            </span>
            <a className="scroll-hint" href="#europe">
              AŞAĞI KAYDIR <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>

        <div className="ticker" aria-label="ELİS ULUSAL FORUM">
          <div className="ticker-track" aria-hidden="true">
            <span>AKADEMİK TARTIŞMA</span>
            <b>◆</b>
            <span>ARAŞTIRMA</span>
            <b>◆</b>
            <span>DİPLOMASİ</span>
            <b>◆</b>
            <span>MÜZAKERE</span>
            <b>◆</b>
            <span>AKADEMİK TARTIŞMA</span>
            <b>◆</b>
            <span>ARAŞTIRMA</span>
            <b>◆</b>
            <span>DİPLOMASİ</span>
            <b>◆</b>
            <span>MÜZAKERE</span>
            <b>◆</b>
          </div>
        </div>

        <section className="theme-section section-wrap reveal-on-scroll" id="europe" aria-labelledby="europe-title">
          <div className="section-label"><span>01 / EUROPE 2027</span><span>AVRUPA TEMASI</span></div>
          <div className="theme-layout">
            <p className="eyebrow">BU YILIN ODAĞI · EUROPE</p>
            <div>
              <h2 id="europe-title">Avrupa,<br /><span>tarih, kültür ve diplomasi.</span></h2>
              <p className="theme-description">Avrupa'yı tarih, kültür, diplomasi, hukuk, ekonomi, siyaset ve uluslararası ilişkiler açısından ele alıyoruz. Prestijli akademik kurumların mirasını taşıyan bir forum olarak, Avrupa'nın zengin entelektüel geleneğini gençlerle buluşturuyoruz.</p>
              <div className="theme-pillars"><span>01 <b>Tarih ve Kültür</b></span><span>02 <b>Diplomasi</b></span><span>03 <b>Uluslararası İlişkiler</b></span><span>04 <b>Hukuk ve Ekonomi</b></span></div>
            </div>
          </div>
        </section>

        <section className="section-wrap reveal-on-scroll" id="hakkimizda" aria-labelledby="about-title">
          <div className="section-label"><span>02 / HAKKIMIZDA</span><span>ELİS ULUSAL FORUM</span></div>
          <div className="about-grid">
            <div>
              <p className="eyebrow">ELİS ULUSAL FORUM</p>
              <h2 id="about-title">Akademik tartışma,<br /><span>araştırma ve diplomasi.</span></h2>
              <div className="about-copy">
                <p>ELİS ULUSAL FORUM, gençleri akademik tartışma, araştırma, diplomasi, müzakere ve fikir üretimi etrafında bir araya getiren ulusal bir forumdur.</p>
                <p>Prestijli üniversite konferanslarının ciddiyeti ve kurumsal kimliği ile, gençlerin entelektüel gelişimine katkı sağlıyoruz. Katılımcılar, komiteler aracılığıyla akademik düşünme becerilerini geliştirir ve uluslararası ilişkiler alanında deneyim kazanır.</p>
                <Link className="underlined-link" href="/hakkimizda">Daha fazlasını öğren <span aria-hidden="true">↗</span></Link>
              </div>
            </div>
            <div className="about-stats">
              <div>
                <div className="stat-number">9</div>
                <div className="stat-caption">AKADEMİK KOMİTE</div>
              </div>
              <div>
                <div className="stat-number">3</div>
                <div className="stat-caption">GÜN</div>
              </div>
              <div>
                <div className="stat-number">∞</div>
                <div className="stat-caption">FİKİR</div>
              </div>
              <div className="stat-aside">
                GENÇLERİN<br />
                AKADEMİK<br />
                FORUMU
              </div>
            </div>
          </div>
        </section>

        <section className="news-showcase section-wrap reveal-on-scroll" aria-label="Forum duyuruları">
          <div className="news-showcase-copy"><p className="eyebrow">FORUM'DAN HABERLER</p><h2>Duyurular<br /><span>ve gelişmeler.</span></h2><p>Başvuru süreci, program ve forumdan notlar tek yerde.</p></div>
          <AnnouncementsPhone announcements={site.announcements} activities={site.activities} siteError={siteError} />
        </section>

        <section
          className="commissions section-wrap reveal-on-scroll"
          id="komisyonlar"
          aria-labelledby="commissions-title"
        >
          <div className="section-label">
            <span>03 / KOMİTELER</span>
            <span>AKADEMİK KOMİTELER</span>
          </div>
          <div className="commissions-intro">
            <div>
              <p className="eyebrow">AKADEMİK KOMİTELER</p>
              <h2 id="commissions-title">
                9 Komite,
                <br />
                <span>9 Farklı Perspektif.</span>
              </h2>
            </div>
            <div className="commissions-copy">
              <p>
                Farklı akademik alanlarda çalışan 9 komitemiz ile tanışın.
              </p>
              <Link
                className="underlined-link"
                href="/komisyonlar"
              >
                Tüm komiteleri gör <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <div className="commission-grid">
            {site.commissions.map((commission, index) => (
              <Link className="commission-card" href={`/komisyonlar/${commission.slug}`} key={commission.slug}>
                <span className="card-index">{String(index + 1).padStart(2, "0")}</span>
                <h3>{commission.name}</h3>
                <p>{commission.description}</p>
                <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
              </Link>
            ))}
          </div>
        </section>

        <section
          className="speakers-section section-wrap reveal-on-scroll"
          id="konusmacilar"
          aria-labelledby="speakers-title"
        >
          <div className="section-label">
            <span>04 / SAHNEDE</span>
            <span>FİKİRLERİYLE İZ BIRAKANLAR</span>
          </div>
          <div className="carousel-heading">
            <div>
              <p className="eyebrow">KONUŞMACILAR</p>
              <h2 id="speakers-title">
                Konuşmacılar<span>.</span>
              </h2>
            </div>
            <CarouselControls target="speaker-track" />
          </div>
          <PersonCarousel
            id="speaker-track"
            people={site.speakers}
            kind="speaker"
          />
        </section>

        <section
          className="sponsors section-wrap reveal-on-scroll"
          id="sponsorlar"
          aria-labelledby="sponsors-title"
        >
          <div className="section-label">
            <span>05 / BİRLİKTE</span>
            <span>GÜCÜNÜ BİRLİKTELİKTEN AL</span>
          </div>
          <div className="sponsor-intro">
            <div>
              <p className="eyebrow">ORTAK GELECEĞE DESTEK VER</p>
              <h2 id="sponsors-title">
                İyi fikirler
                <br />
                <span>birlikte büyür.</span>
              </h2>
            </div>
            <div className="sponsor-copy">
              <p>
                ELİS ULUSAL FORUM'un geleceğini şekillendiren markaları ve kurumlarıyla
                tanışmak için sabırsızlanıyoruz.
              </p>
              <a
                className="underlined-link"
                href={site.settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
              >
                İş birliği için iletişime geç <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <div className="sponsor-carousel">
            <button
              type="button"
              className="carousel-button"
              aria-label="Önceki sponsorlar"
              onClick={() => scrollCarousel("sponsor-track", -1)}
            >
              ←
            </button>
            <div className="carousel-viewport">
              <div
                className="sponsor-track"
                id="sponsor-track"
                tabIndex={0}
                aria-label="ELİS ULUSAL FORUM sponsorları"
              >
                {site.sponsors.length === 0 ? (
                  <div className="sponsor-placeholder">
                    SPONSORLAR
                    <br />
                    <span>YAKINDA</span>
                  </div>
                ) : (
                  site.sponsors.map((sponsor) => (
                    <a
                      className="sponsor-placeholder"
                      key={sponsor.id}
                      href={sponsor.websiteUrl || undefined}
                      target={sponsor.websiteUrl ? "_blank" : undefined}
                      rel={sponsor.websiteUrl ? "noreferrer" : undefined}
                    >
                      {sponsor.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={sponsor.logoUrl} alt={sponsor.name} />
                      ) : (
                        sponsor.name
                      )}
                    </a>
                  ))
                )}
              </div>
            </div>
            <button
              type="button"
              className="carousel-button"
              aria-label="Sonraki sponsorlar"
              onClick={() => scrollCarousel("sponsor-track", 1)}
            >
              →
            </button>
          </div>
        </section>

        <section
          className="closing-cta"
          aria-labelledby="closing-title"
        >
          <p className="eyebrow">
            {site.settings.eventDate.toLocaleUpperCase("tr-TR")}
          </p>
          <h2 id="closing-title">
            Gelecek burada
            <br />
            şekilleniyor<span>.</span>
          </h2>
          <Link className="button button-light" href="/basvuru">
            ELİS ULUSAL FORUM ekibine katıl <span aria-hidden="true">↗</span>
          </Link>
          <span className="closing-asterisk" aria-hidden="true">
            ✳
          </span>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
