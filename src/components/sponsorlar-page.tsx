"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import { OFFICIAL_EMAILS } from "@/lib/official-emails";

export default function SponsorlarPage() {
  const { site, siteLoading } = usePublicSiteData();

  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container">
          <header className="page-header">
            <span className="eyebrow">Destekçilerimiz</span>
            <h1>Sponsorlarımız</h1>
            <p className="page-lead">
              ELİS Ulusal Forum&apos;un hayata geçirilmesine katkı sağlayan kurum, kuruluş ve destekçilerimiz.
            </p>
          </header>

          {siteLoading ? (
            <section className="empty-state" role="status" aria-live="polite">
              <p>Sponsorlar yükleniyor…</p>
            </section>
          ) : site.sponsors.length === 0 ? (
            <section
              style={{
                padding: "48px 28px",
                textAlign: "center",
                border: "1px solid var(--border-strong)",
                borderTop: "2px solid var(--ink)",
                background: "rgba(255, 255, 255, 0.85)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 14,
              }}
            >
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                Sponsorluk
              </span>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>
                Sponsorlarımız çok yakında açıklanacak
              </h2>
              <p
                style={{
                  margin: 0,
                  maxWidth: 520,
                  fontSize: 14,
                  lineHeight: 1.65,
                  color: "var(--muted)",
                }}
              >
                Sponsorluk görüşmeleri, teklifler ve iş birlikleri için Finans Ekibimizle doğrudan iletişime geçebilirsiniz.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginTop: 6 }}>
                <a
                  href={`mailto:${OFFICIAL_EMAILS.finance.address}`}
                  className="btn btn-primary btn-sm"
                >
                  {OFFICIAL_EMAILS.finance.address}
                </a>
                <Link href="/iletisim" className="btn btn-secondary btn-sm">
                  İletişim Sayfası →
                </Link>
              </div>
            </section>
          ) : (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                  gap: 16,
                }}
              >
                {site.sponsors.map((sponsor) => {
                  const cardContent = (
                    <>
                      <div
                        style={{
                          width: "100%",
                          height: 110,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: 16,
                          background: "#fafafa",
                          borderBottom: "1px solid var(--border)",
                        }}
                      >
                        {sponsor.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={sponsor.logoUrl}
                            alt={sponsor.name}
                            style={{
                              maxWidth: "100%",
                              maxHeight: "100%",
                              objectFit: "contain",
                              filter: "grayscale(100%)",
                            }}
                          />
                        ) : (
                          <span
                            style={{
                              fontSize: 15,
                              fontWeight: 600,
                              color: "var(--ink)",
                              textAlign: "center",
                            }}
                          >
                            {sponsor.name}
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          padding: "14px 16px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 8,
                        }}
                      >
                        <strong style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>
                          {sponsor.name}
                        </strong>
                        {sponsor.websiteUrl && (
                          <span style={{ fontSize: 12, color: "var(--muted)" }} aria-hidden="true">
                            ↗
                          </span>
                        )}
                      </div>
                    </>
                  );

                  const cardStyle = {
                    display: "flex",
                    flexDirection: "column" as const,
                    border: "1px solid var(--border-strong)",
                    background: "rgba(255, 255, 255, 0.9)",
                    textDecoration: "none",
                    transition: "border-color 160ms ease, transform 160ms ease",
                  };

                  return sponsor.websiteUrl ? (
                    <a
                      key={sponsor.id}
                      href={sponsor.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={cardStyle}
                    >
                      {cardContent}
                    </a>
                  ) : (
                    <article key={sponsor.id} style={cardStyle}>
                      {cardContent}
                    </article>
                  );
                })}
              </div>

              <section
                style={{
                  marginTop: 40,
                  padding: "24px 28px",
                  border: "1px solid var(--border)",
                  background: "rgba(255, 255, 255, 0.78)",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                }}
              >
                <div>
                  <h2 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 600 }}>
                    Sponsorluk ve İş Birliği
                  </h2>
                  <p style={{ margin: 0, fontSize: 13.5, color: "var(--muted)" }}>
                    ELİS Ulusal Forum&apos;a destek olmak için Finans Ekibimizle iletişime geçebilirsiniz.
                  </p>
                </div>
                <a
                  href={`mailto:${OFFICIAL_EMAILS.finance.address}`}
                  className="btn btn-secondary btn-sm"
                >
                  {OFFICIAL_EMAILS.finance.address}
                </a>
              </section>
            </>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
