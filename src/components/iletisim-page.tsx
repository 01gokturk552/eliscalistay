"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import ContactForm from "@/components/contact-form";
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

    document.querySelectorAll(".reveal-on-scroll, .reveal-fade, .reveal-scale, .contact-info-grid").forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);
}

export default function IletisimPage() {
  const { site } = usePublicSiteData();
  useScrollReveal();

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="section-wrap page-hero euro-arch-section"
          aria-labelledby="contact-title"
        >
          <div className="section-label">
            <span>İLETİŞİM</span>
            <span>ELİS ULUSAL FORUM</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">BİZİMLE İLETİŞİME GEÇ</p>
              <h1 id="contact-title">
                Birlikte
                <br />
                <span>konuşalım.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              Soruların, iş birliği önerilerin veya forum detayları için
              aşağıdaki kanallardan bize ulaşabilirsin.
            </p>
          </div>

          {/* Bölüm 1: Mekanımız ve Tarihimiz */}
          <div className="contact-section-block reveal-on-scroll">
            <div className="contact-section-header">
              <span className="contact-section-number">01</span>
              <h2>Mekanımız ve Tarihimiz</h2>
            </div>
            <div className="contact-section-content">
              <div className="contact-grid">
                <div className="contact-card">
                  <span className="contact-card-label">TARİH</span>
                  <strong>{site.settings.eventDate}</strong>
                  <span className="contact-card-note">
                    ELİS ULUSAL FORUM etkinlik günleri
                  </span>
                </div>
                <div className="contact-card">
                  <span className="contact-card-label">MEKÂN</span>
                  <strong>{site.settings.venue}</strong>
                  <span className="contact-card-note">
                    Etkinlik adresi ve katılımcı bilgilendirmesi
                  </span>
                </div>
                <a
                  className="contact-card"
                  href={site.settings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="contact-card-label">INSTAGRAM</span>
                  <strong>@eliscalistay</strong>
                  <span className="contact-card-note">
                    Güncel duyurular ve gönderiler için profilimizi takip et ↗
                  </span>
                </a>
                {site.settings.contactEmail && <a className="contact-card" href={`mailto:${site.settings.contactEmail}`}><span className="contact-card-label">E-POSTA</span><strong>{site.settings.contactEmail}</strong><span className="contact-card-note">Kurumsal iletişim ↗</span></a>}
              </div>
            </div>
          </div>

          {/* Bölüm 2: Bilmeniz Gerekenler */}
          <div className="contact-section-block reveal-on-scroll">
            <div className="contact-section-header">
              <span className="contact-section-number">02</span>
              <h2>Bilmeniz Gerekenler</h2>
            </div>
            <div className="contact-section-content">
              <div className="contact-info-grid">
                <article className="contact-info-card">
                  <span className="contact-info-label">BAŞVURU</span>
                  <h3>Ekip Başvurusu</h3>
                  <p>ELİS ULUSAL FORUM ekibine katılmak için başvuru sayfamızı kullanarak departmanını seçebilirsin.</p>
                  <Link className="contact-info-link" href="/basvuru">Başvuru sayfasına git ↗</Link>
                </article>
                <article className="contact-info-card">
                  <span className="contact-info-label">DELEGE</span>
                  <h3>Delege Başvurusu</h3>
                  <p>Forum delegei olarak komitelerde ve katılımcı deneyiminde yer almak için başvurunu tamamla.</p>
                  <Link className="contact-info-link" href="/basvuru/delege">Delege başvurusu ↗</Link>
                </article>
                <article className="contact-info-card">
                  <span className="contact-info-label">DELEGASYON</span>
                  <h3>Okul/Kurum Delegasyonu</h3>
                  <p>Okul veya kurumunuz adına katılımcı listesini gönderin. Kabul edilip ödeme tamamlanınca listedeki her kişiye ayrı QR verilir.</p>
                  <Link className="contact-info-link" href="/basvuru/delegasyon">Delegasyon başvurusu ↗</Link>
                </article>
                <article className="contact-info-card">
                  <span className="contact-info-label">İŞ BİRLİĞİ</span>
                  <h3>Sponsorluk ve İş Birliği</h3>
                  <p>İş birliği ve sponsorluk talepleri için Instagram üzerinden direct mesaj gönderebilirsin.</p>
                  <a className="contact-info-link" href={site.settings.instagramUrl} target="_blank" rel="noreferrer">Instagram'da iletişime geç ↗</a>
                </article>
              </div>
            </div>
          </div>

          <ContactForm />
          <p className="contact-footer-note">
            İş birliği ve sponsorluk talepleri için Instagram üzerinden direct
            mesaj gönderebilir veya ekibimizin bir parçası olmak için{" "}
            <Link href="/basvuru">başvuru sayfamızı</Link> ziyaret
            edebilirsin.
          </p>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
