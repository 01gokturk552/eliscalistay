"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  CarouselControls,
  PersonCarousel,
  scrollCarousel,
} from "@/components/people-carousel";
import { usePublicSiteData } from "@/components/use-public-site";
import type { PublicSiteData } from "@/lib/content-types";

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
    <aside className="phone-stage" aria-label="ELİS ÇALIŞTAY duyuruları">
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
        <span className="live-dot" /> ELİS ÇALIŞTAY'DAN · CANLI DUYURULAR
      </p>
    </aside>
  );
}

export default function PublicHome() {
  const { site, siteError } = usePublicSiteData();

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="hero home-hero"
          id="anasayfa"
          aria-labelledby="hero-title"
        >
          <div className="hero-topline">
            <span className="eyebrow">
              <span className="live-dot" /> ELİS ÇALIŞTAY 2027
            </span>
            <span className="hero-edition">
              TEMA: <span>SORGULAMA</span>
            </span>
          </div>
          <div className="hero-main home-hero-main">
            <div className="hero-copy home-hero-copy">
              <p className="hero-kicker">BİR FİKİR, BİN DEĞİŞİM</p>
              <h1 id="hero-title">
                ELİS
                <br /> <span>ÇALIŞTAY</span>
              </h1>
              <p className="hero-description">
                Dijital çağda eleştirel düşünme, medya okuryazarlığı ve etik üzerine gençlerin sorgulama kültürünü geliştirmek için bir araya geliyoruz.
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
              </div>
              <div className="hero-actions">
                <Link className="button button-dark" href="/basvuru">
                  Ekibe başvur <span aria-hidden="true">↘</span>
                </Link>
                <Link className="text-link" href="/ekip">
                  Ekibimizle tanış <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
            <AnnouncementsPhone
              announcements={site.announcements}
              activities={site.activities}
              siteError={siteError}
            />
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
            <a className="scroll-hint" href="#komisyonlar">
              AŞAĞI KAYDIR <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>

        <div className="ticker" aria-label="ELİS ÇALIŞTAY">
          <div className="ticker-track" aria-hidden="true">
            <span>YENİ FİKİRLER</span>
            <b>◆</b>
            <span>YENİ SESLER</span>
            <b>◆</b>
            <span>YARATICILIK</span>
            <b>◆</b>
            <span>YENİ FİKİRLER</span>
            <b>◆</b>
            <span>YENİ SESLER</span>
            <b>◆</b>
            <span>YARATICILIK</span>
            <b>◆</b>
          </div>
        </div>

        <section
          className="commissions section-wrap"
          id="komisyonlar"
          aria-labelledby="commissions-title"
        >
          <div className="section-label">
            <span>02 / KOMİSYONLAR</span>
            <span>ÇALIŞTAY KOMİSYONLARI</span>
          </div>
          <div className="commissions-intro">
            <div>
              <p className="eyebrow">ÇALIŞTAY KOMİSYONLARI</p>
              <h2 id="commissions-title">
                10 Komisyon,
                <br />
                <span>10 Farklı Perspektif.</span>
              </h2>
            </div>
            <div className="commissions-copy">
              <p>
                Dijital çağda eleştirel düşünme, medya okuryazarlığı ve etik üzerine odaklanan 10 farklı komisyonumuz ile tanışın.
              </p>
              <a
                className="underlined-link"
                href="/komisyonlar"
              >
                Tüm komisyonları gör <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <div className="commission-grid">
            <Link className="commission-card" href="/komisyonlar/mars-2050">
              <span className="card-index">01</span>
              <h3>Mars 2050</h3>
              <p>Uzay Hukuku, Fütürizm ve Gelecek Çalışmaları</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </Link>
            <Link className="commission-card" href="/komisyonlar/matrix">
              <span className="card-index">02</span>
              <h3>Matrix</h3>
              <p>Felsefe, Epistemoloji ve Yapay Zekâ Etiği</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </Link>
            <Link className="commission-card" href="/komisyonlar/black-mirror">
              <span className="card-index">03</span>
              <h3>Black Mirror</h3>
              <p>Bilim, Teknoloji Etiği ve Dijital Sosyoloji</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </Link>
            <Link className="commission-card" href="/komisyonlar/uluslararasi">
              <span className="card-index">04</span>
              <h3>Uluslararası İlişkiler</h3>
              <p>Küresel Siyaset, Diplomasi ve Uluslararası Güvenlik</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </Link>
            <Link className="commission-card" href="/komisyonlar/siyaset">
              <span className="card-index">05</span>
              <h3>Siyaset ve Kamu Politikaları</h3>
              <p>Siyaset Bilimi, Kamu Yönetimi ve Yönetim Organizasyonu</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </Link>
            <Link className="commission-card" href="/komisyonlar/hukuk">
              <span className="card-index">06</span>
              <h3>Hukuk ve İnsan Hakları</h3>
              <p>Evrensel Hukuk, Siber Hukuk ve Ceza Adaleti</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </Link>
            <Link className="commission-card" href="/komisyonlar/ekonomi">
              <span className="card-index">07</span>
              <h3>Ekonomi ve Küresel Finans</h3>
              <p>Dijital Ekonomi, Finansal Teknolojiler ve Ekonomi Politik</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </Link>
            <Link className="commission-card" href="/komisyonlar/toplum">
              <span className="card-index">08</span>
              <h3>Toplum ve Psikoloji</h3>
              <p>Sosyoloji, Sosyal Psikoloji ve Toplumsal Dönüşüm</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </Link>
            <Link className="commission-card" href="/komisyonlar/kultur">
              <span className="card-index">09</span>
              <h3>Kültür ve Sanat</h3>
              <p>Sanat Felsefesi, Dijital Kültür ve Telif Hukuku</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </Link>
            <Link className="commission-card" href="/komisyonlar/soguk-savas">
              <span className="card-index">10</span>
              <h3>Soğuk Savaş</h3>
              <p>Yakın Çağ Siyasi Tarihi, İdeolojiler ve Stratejik Analiz</p>
              <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
            </Link>
          </div>
        </section>

        <section
          className="speakers-section section-wrap"
          id="konusmacilar"
          aria-labelledby="speakers-title"
        >
          <div className="section-label">
            <span>03 / SAHNEDE</span>
            <span>FİKİRLERİYLE İZ BIRAKANLAR</span>
          </div>
          <div className="carousel-heading">
            <div>
              <p className="eyebrow">YENİ SESLER, GÜÇLÜ FİKİRLER</p>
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
          className="sponsors section-wrap"
          id="sponsorlar"
          aria-labelledby="sponsors-title"
        >
          <div className="section-label">
            <span>04 / BİRLİKTE</span>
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
                ELİS ÇALIŞTAY'ın geleceğini şekillendiren markaları ve kurumlarıyla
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
                aria-label="ELİS ÇALIŞTAY sponsorları"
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
            ELİS ÇALIŞTAY ekibine katıl <span aria-hidden="true">↗</span>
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
