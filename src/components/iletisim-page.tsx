"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import ContactForm from "@/components/contact-form";

export default function IletisimPage() {
  const { site } = usePublicSiteData();

  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container">
          <header className="page-header">
            <span className="eyebrow">İletişim</span>
            <h1>Bize Ulaşın</h1>
            <p className="page-lead">
              Sorularınız, iş birliği talepleriniz veya forum hakkında bilgi almak için aşağıdaki kanalları kullanabilirsiniz.
            </p>
          </header>

          <div className="contact-layout">
            <div>
              <div className="contact-info-list">
                <div className="contact-info-row">
                  <span>Tarih</span>
                  <strong>{site.settings.eventDate || "23–25 Haziran 2027"}</strong>
                </div>
                <div className="contact-info-row">
                  <span>Mekân</span>
                  <strong>{site.settings.venue || "Bağcılar Belediyesi Başkanlık Salonu (Yeni Hizmet Binası)"}</strong>
                </div>
                <div className="contact-info-row">
                  <span>Instagram</span>
                  <a href={site.settings.instagramUrl || "https://www.instagram.com/eliscalistay/"} target="_blank" rel="noreferrer">
                    @eliscalistay ↗
                  </a>
                </div>
                {site.settings.contactEmail && (
                  <div className="contact-info-row">
                    <span>E-posta</span>
                    <a href={`mailto:${site.settings.contactEmail}`}>
                      {site.settings.contactEmail}
                    </a>
                  </div>
                )}
              </div>

              <div className="leader-box">
                <span className="eyebrow" style={{ marginBottom: 4 }}>Organizasyon Başkanı / Genel Koordinatör</span>
                <h3>Yiğit Efe SEVİR</h3>
                <p>
                  Resmî iletişim, sponsorluk ve iş birliği talepleri için organizasyon e-posta adresi veya Instagram hesabı üzerinden ulaşabilirsiniz.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {site.settings.contactEmail && (
                    <a href={`mailto:${site.settings.contactEmail}`} className="btn btn-primary btn-sm">
                      E-posta Gönder
                    </a>
                  )}
                  <a
                    href={site.settings.instagramUrl || "https://www.instagram.com/eliscalistay/"}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    Instagram ↗
                  </a>
                </div>
              </div>

              <div style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: 10 }}>
                <Link href="/basvuru/delege" className="btn btn-secondary btn-sm">Delege Başvurusu</Link>
                <Link href="/basvuru/ekip" className="btn btn-secondary btn-sm">Ekip Başvurusu</Link>
                <Link href="/sss" className="btn btn-ghost btn-sm">Sıkça Sorulan Sorular →</Link>
              </div>
            </div>

            <div>
              <span className="eyebrow">Mesaj Gönder</span>
              <h2 className="section-heading" style={{ marginBottom: 20 }}>Doğrudan Yazın</h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
