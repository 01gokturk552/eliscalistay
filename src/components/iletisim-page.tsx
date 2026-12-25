"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import ContactForm from "@/components/contact-form";
import { OFFICIAL_EMAILS, OFFICIAL_EMAIL_LIST } from "@/lib/official-emails";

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
              Sorularınız, ekip başvurularınız, sponsorluk ve iş birliği talepleriniz için ilgili birimin resmî e-posta adresini kullanabilirsiniz.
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
              </div>

              <div className="leader-box" style={{ marginTop: 20 }}>
                <span className="eyebrow" style={{ marginBottom: 8 }}>Resmî İletişim Birimleri</span>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {OFFICIAL_EMAIL_LIST.map((item) => (
                    <div
                      key={item.address}
                      style={{
                        paddingTop: 12,
                        borderTop: "1px solid var(--border)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                      }}
                    >
                      <h3 style={{ margin: 0, fontSize: 15 }}>{item.unit}</h3>
                      <p style={{ margin: 0, fontSize: 12.5 }}>{item.description}</p>
                      <a
                        href={`mailto:${item.address}`}
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: "var(--ink)",
                          textDecoration: "underline",
                          textUnderlineOffset: 3,
                          wordBreak: "break-word",
                        }}
                      >
                        {item.address}
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="leader-box" style={{ marginTop: 20 }}>
                <span className="eyebrow" style={{ marginBottom: 4 }}>Organizasyon Başkanı / Genel Koordinatör</span>
                <h3>Yiğit Efe SEVİR</h3>
                <p>
                  Genel etkinlik soruları için Etkinlik Yönetimi, sponsorluk ve ödeme süreçleri için Finans Ekibi e-posta adresleri üzerinden ulaşabilirsiniz.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <a href={`mailto:${OFFICIAL_EMAILS.event.address}`} className="btn btn-primary btn-sm">
                    Etkinlik Yönetimine Yaz
                  </a>
                  <a href={`mailto:${OFFICIAL_EMAILS.finance.address}`} className="btn btn-secondary btn-sm">
                    Finans Ekibine Yaz
                  </a>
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
