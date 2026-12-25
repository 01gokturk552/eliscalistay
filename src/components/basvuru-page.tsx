"use client";

import Link from "next/link";
import {
  ApplicationCheckingCard,
  ApplicationClosedCard,
  ApplicationForm,
  DepartmentPicker,
  formatDeadline,
} from "@/components/application-form";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { usePublicSiteData } from "@/components/use-public-site";
import {
  applicationDepartments,
  type ApplicationDepartmentId,
} from "@/lib/content-types";
import { OFFICIAL_EMAILS } from "@/lib/official-emails";
import {
  getApplicationControlKey,
  isApplicationTypeOpen,
} from "@/lib/application-controls";
import "@/app/applications.css";

export function BasvuruIndexPage() {
  const { site, siteLoading } = usePublicSiteData();
  const teamOpen = !siteLoading && isApplicationTypeOpen(site.settings, "team");
  const delegateOpen = !siteLoading && isApplicationTypeOpen(site.settings, "delegate");
  const delegationOpen = !siteLoading && isApplicationTypeOpen(site.settings, "delegation");

  const statusBadgeStyle = (open: boolean) => ({
    display: "inline-flex",
    alignItems: "center",
    padding: "2px 8px",
    fontSize: 10.5,
    fontWeight: 600,
    letterSpacing: "0.06em",
    textTransform: "uppercase" as const,
    border: "1px solid #0a0a0a",
    background: open ? "#0a0a0a" : "#ffffff",
    color: open ? "#ffffff" : "#525252",
  });

  const badgeLabel = (open: boolean) => (siteLoading ? "Kontrol Ediliyor" : open ? "Açık" : "Kapalı");

  return (
    <>
      <SiteHeader />
      <main className="apply-page">
        <div className="section-wrap">
          <div className="section-label">
            <span>Katılım</span>
            <span>Son Başvuru: {formatDeadline(site.settings.applicationDeadline)}</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">Başvurularımız</h2>
            <p className="page-heading-copy">
              ELİS ULUSAL FORUM ekibine katılmak veya delege/delegasyon olarak yer almak için ilgili başvuru türünü seçin.
            </p>
          </div>

          <div className="application-type-grid">
            <Link className="application-type-card" href="/basvuru/ekip">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span className="application-number">01 · Ekip</span>
                <span style={statusBadgeStyle(teamOpen)}>{badgeLabel(teamOpen)}</span>
              </div>
              <h3>Ekip Başvurusu</h3>
              <p>
                Organizasyonu hayata geçiren ekibin bir parçası olmak için departmanınızı seçin ve başvurunuzu tamamlayın.
              </p>
              <span className="card-link">{teamOpen ? "Departman Seç →" : "Detayları Gör →"}</span>
            </Link>
            <Link className="application-type-card" href="/basvuru/delege">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span className="application-number">02 · Delege</span>
                <span style={statusBadgeStyle(delegateOpen)}>{badgeLabel(delegateOpen)}</span>
              </div>
              <h3>Delege Başvurusu</h3>
              <p>
                Forum delegesi olarak akademik komitelerde ve tartışmalarda yer almak için bireysel başvurunuzu tamamlayın.
              </p>
              <span className="card-link">{delegateOpen ? "Başvur →" : "Detayları Gör →"}</span>
            </Link>
            <Link className="application-type-card" href="/basvuru/delegasyon">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span className="application-number">03 · Kurum</span>
                <span style={statusBadgeStyle(delegationOpen)}>{badgeLabel(delegationOpen)}</span>
              </div>
              <h3>Delegasyon Başvurusu</h3>
              <p>
                Okul veya kurumunuz adına 5–20 kişilik katılımcı listesiyle toplu başvuru yapın.
              </p>
              <span className="card-link">{delegationOpen ? "Başvur →" : "Detayları Gör →"}</span>
            </Link>
          </div>

          <div className="application-private-note">
            <span>Daha önce başvuru yaptıysanız:</span>
            <Link href="/basvuru/takip">Başvuru durumunu takip et →</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function BasvuruEkipPage() {
  const { site, siteLoading } = usePublicSiteData();
  const teamOpen = isApplicationTypeOpen(site.settings, "team");

  return (
    <>
      <SiteHeader />
      <main className="apply-page">
        <div className="section-wrap">
          <div className="section-label">
            <span>Başvurular / Ekip</span>
            <span>Son Başvuru: {formatDeadline(site.settings.applicationDeadline)}</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">Ekip Başvurusu</h2>
            <p className="page-heading-copy">
              Sana en uygun departmanı seç. Her ekip için ayrı sorularla kendi sayfasından başvurunu tamamla.
            </p>
          </div>
          {siteLoading ? (
            <ApplicationCheckingCard />
          ) : !teamOpen ? (
            <ApplicationClosedCard />
          ) : (
            <div className="application-layout">
              <div className="application-intro">
                <span className="application-number">Bilgilendirme</span>
                <h3>Departmanını Seç</h3>
                <p>
                  Formu yapay zekâ kullanmadan doldurmalısın; aksi hâlde başvurun geçersiz sayılır.
                </p>
                <div className="apply-meta-list">
                  <div className="apply-meta-row">
                    <span>Son Başvuru</span>
                    <strong>{formatDeadline(site.settings.applicationDeadline)}</strong>
                  </div>
                  <div className="apply-meta-row">
                    <span>Şartlar</span>
                    <strong>Tüm zorunlu (*) alanlar eksiksiz doldurulmalıdır.</strong>
                  </div>
                  <div className="apply-meta-row">
                    <span>İnsan Kaynakları</span>
                    <a href={`mailto:${OFFICIAL_EMAILS.hr.address}`} style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3, wordBreak: "break-word" }}>
                      {OFFICIAL_EMAILS.hr.address}
                    </a>
                  </div>
                </div>
                <p className="application-private-note">
                  <Link href="/basvuru">← Başvurulara Dön</Link>
                </p>
              </div>
              <DepartmentPicker />
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function BasvuruDelegePage() {
  const { site, siteError, siteLoading } = usePublicSiteData();
  const departmentInfo = applicationDepartments.DELEGE;
  const delegateOpen = isApplicationTypeOpen(site.settings, "delegate");

  return (
    <>
      <SiteHeader />
      <main className="apply-page">
        <div className="section-wrap">
          <div className="section-label">
            <span>Başvurular / Delege</span>
            <span>Son Başvuru: {formatDeadline(site.settings.applicationDeadline)}</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">{departmentInfo.name}</h2>
            <p className="page-heading-copy">{departmentInfo.description}</p>
          </div>
          {siteLoading ? (
            <ApplicationCheckingCard />
          ) : !delegateOpen ? (
            <ApplicationClosedCard />
          ) : (
            <div className="application-layout">
              <div className="application-intro">
                <span className="application-number">Bireysel Katılım</span>
                <h3>Delege Bilgileri</h3>
                <div className="apply-meta-list">
                  <div className="apply-meta-row">
                    <span>Katılım Ücreti</span>
                    <strong>{site.settings.delegateFee} TL</strong>
                  </div>
                  <div className="apply-meta-row">
                    <span>Son Başvuru</span>
                    <strong>{formatDeadline(site.settings.applicationDeadline)}</strong>
                  </div>
                  <div className="apply-meta-row">
                    <span>Motivasyon</span>
                    <strong>En az 100 kelime</strong>
                  </div>
                  <div className="apply-meta-row">
                    <span>Etkinlik Yönetimi</span>
                    <a href={`mailto:${OFFICIAL_EMAILS.event.address}`} style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3, wordBreak: "break-word" }}>
                      {OFFICIAL_EMAILS.event.address}
                    </a>
                  </div>
                  <div className="apply-meta-row">
                    <span>Ödeme / Finans</span>
                    <a href={`mailto:${OFFICIAL_EMAILS.finance.address}`} style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3, wordBreak: "break-word" }}>
                      {OFFICIAL_EMAILS.finance.address}
                    </a>
                  </div>
                </div>
                <p className="application-private-note">
                  <Link href="/basvuru">← Başvurulara Dön</Link>
                </p>
              </div>
              <ApplicationForm
                site={site}
                siteError={siteError}
                department="DELEGE"
              />
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function BasvuruDelegasyonPage() {
  const { site, siteError, siteLoading } = usePublicSiteData();
  const departmentInfo = applicationDepartments.DELEGASYON;
  const delegationOpen = isApplicationTypeOpen(site.settings, "delegation");

  return (
    <>
      <SiteHeader />
      <main className="apply-page">
        <div className="section-wrap">
          <div className="section-label">
            <span>Başvurular / Delegasyon</span>
            <span>Toplam Ücret: {site.settings.delegationFee} TL</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">{departmentInfo.name}</h2>
            <p className="page-heading-copy">
              {departmentInfo.description} Ödeme onayından sonra listedeki her kişi için ayrı QR kodu oluşturulur.
            </p>
          </div>
          {siteLoading ? (
            <ApplicationCheckingCard />
          ) : !delegationOpen ? (
            <ApplicationClosedCard />
          ) : (
            <div className="application-layout">
              <div className="application-intro">
                <span className="application-number">Okul / Kurum</span>
                <h3>Toplu Başvuru</h3>
                <div className="apply-meta-list">
                  <div className="apply-meta-row">
                    <span>Toplam Ücret</span>
                    <strong>{site.settings.delegationFee} TL</strong>
                  </div>
                  <div className="apply-meta-row">
                    <span>Katılımcı Sayısı</span>
                    <strong>5 – 20 kişi arası</strong>
                  </div>
                  <div className="apply-meta-row">
                    <span>Motivasyon</span>
                    <strong>En az 50 kelime</strong>
                  </div>
                  <div className="apply-meta-row">
                    <span>Etkinlik Yönetimi</span>
                    <a href={`mailto:${OFFICIAL_EMAILS.event.address}`} style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3, wordBreak: "break-word" }}>
                      {OFFICIAL_EMAILS.event.address}
                    </a>
                  </div>
                  <div className="apply-meta-row">
                    <span>Ödeme / Finans</span>
                    <a href={`mailto:${OFFICIAL_EMAILS.finance.address}`} style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3, wordBreak: "break-word" }}>
                      {OFFICIAL_EMAILS.finance.address}
                    </a>
                  </div>
                </div>
                <p className="application-private-note">
                  <Link href="/basvuru">← Başvurulara Dön</Link>
                </p>
              </div>
              <ApplicationForm
                site={site}
                siteError={siteError}
                department="DELEGASYON"
              />
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

export function BasvuruDepartmentPage({
  department,
}: {
  department: ApplicationDepartmentId;
}) {
  const { site, siteError, siteLoading } = usePublicSiteData();
  const departmentInfo = applicationDepartments[department];
  const isTypeOpen = isApplicationTypeOpen(
    site.settings,
    getApplicationControlKey(department),
  );

  return (
    <>
      <SiteHeader />
      <main className="apply-page">
        <div className="section-wrap">
          <div className="section-label">
            <span>Başvurular / Ekip</span>
            <span>Son Başvuru: {formatDeadline(site.settings.applicationDeadline)}</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">{departmentInfo.name}</h2>
            <p className="page-heading-copy">{departmentInfo.description}</p>
          </div>
          {siteLoading ? (
            <ApplicationCheckingCard />
          ) : !isTypeOpen ? (
            <ApplicationClosedCard />
          ) : (
            <div className="application-layout">
              <div className="application-intro">
                <span className="application-number">Departman</span>
                <h3>{departmentInfo.name}</h3>
                <p>{departmentInfo.description}</p>
                <div className="apply-meta-list">
                  <div className="apply-meta-row">
                    <span>Son Başvuru</span>
                    <strong>{formatDeadline(site.settings.applicationDeadline)}</strong>
                  </div>
                  <div className="apply-meta-row">
                    <span>Motivasyon</span>
                    <strong>En az 50 kelime</strong>
                  </div>
                  <div className="apply-meta-row">
                    <span>İnsan Kaynakları</span>
                    <a href={`mailto:${OFFICIAL_EMAILS.hr.address}`} style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3, wordBreak: "break-word" }}>
                      {OFFICIAL_EMAILS.hr.address}
                    </a>
                  </div>
                </div>
                <p className="application-private-note">
                  <Link href="/basvuru/ekip">← Departman Seçimine Dön</Link>
                </p>
              </div>
              <ApplicationForm
                site={site}
                siteError={siteError}
                department={department}
              />
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
