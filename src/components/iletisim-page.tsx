"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import ContactForm from "@/components/contact-form";
import { OFFICIAL_EMAIL_LIST } from "@/lib/official-emails";

const unitShortDescriptions: Record<string, string> = {
  "Genel İletişim": "Etkinlik, program, delege, delegasyon ve genel sorularınız.",
  "Finans Ekibi": "Sponsorluk, iş birlikleri, ödeme ve finansal konular.",
  "İnsan Kaynakları": "Ekip başvuruları, kabul ve ret bildirimleri, mülakatlar ve ekip süreçleri.",
  "Organizasyon Ekibi": "Saha koordinasyonu, operasyonel süreçler ve organizasyonel konular.",
};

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

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr",
                  gap: 12,
                  marginTop: 20,
                }}
                aria-label="Resmî kurumsal iletişim birimleri"
              >
                {OFFICIAL_EMAIL_LIST.map((item) => (
                  <article
                    key={item.unit}
                    className="leader-box"
                    style={{
                      marginTop: 0,
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    <span className="eyebrow" style={{ marginBottom: 0 }}>
                      {item.unit.toLocaleUpperCase("tr-TR")}
                    </span>
                    <p style={{ margin: 0, fontSize: 13 }}>
                      {unitShortDescriptions[item.unit] ?? item.description}
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {item.addresses.map((address) => (
                        <a
                          key={address}
                          href={`mailto:${address}`}
                          className="btn btn-secondary btn-sm"
                          style={{
                            alignSelf: "flex-start",
                            wordBreak: "break-word",
                            textAlign: "left",
                          }}
                        >
                          {address}
                        </a>
                      ))}
                    </div>
                  </article>
                ))}
              </div>

              <div style={{ marginTop: 24, display: "flex", flexWrap: "wrap", gap: 10 }}>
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
