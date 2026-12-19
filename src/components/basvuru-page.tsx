"use client";

import Link from "next/link";
import {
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

export function BasvuruIndexPage() {
  const { site } = usePublicSiteData();

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="applications section-wrap page-hero"
          aria-labelledby="apply-title"
        >
          <div className="section-label">
            <span>02 / KATILIM</span>
            <span>BAŞVURU TÜRÜNÜ SEÇ</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">
              Bu hikâyede
              <br />
              senin de <span>yerin var.</span>
            </h2>
            <div className="application-date">
              <span>SON BAŞVURU TARİHİ</span>
              <strong>
                {formatDeadline(site.settings.applicationDeadline)}
              </strong>
            </div>
          </div>
          <div className="application-type-grid">
            <Link className="application-type-card" href="/basvuru/ekip">
              <span className="application-number">EKİP / 01 — 05</span>
              <h3>Ekip başvurusu</h3>
              <p>
                ELİS ÇALIŞTAY’i hayata geçiren ekibin bir parçası olmak için
                departmanını seç ve kendi sayfandan başvurunu tamamla.
              </p>
              <span className="card-link">
                Departman seç <span aria-hidden="true">↗</span>
              </span>
            </Link>
            <Link className="application-type-card" href="/basvuru/delege">
              <span className="application-number">DELEGE / 06</span>
              <h3>Delege başvurusu</h3>
              <p>
                Etkinlik delegatesi olarak sahnede ve katılımcı deneyiminde yer
                almak için başvurunu tamamla.
              </p>
              <span className="card-link">
                Başvur <span aria-hidden="true">↗</span>
              </span>
            </Link>
            <Link className="application-type-card" href="/basvuru/delegasyon">
              <span className="application-number">OKUL / KURUM</span>
              <h3>Delegasyon başvurusu</h3>
              <p>Okul veya kurumunuz adına katılımcı listesini gönderin. Kabul edilip ödeme tamamlanınca listedeki her kişiye ayrı QR verilir.</p>
              <span className="card-link">Başvur <span aria-hidden="true">↗</span></span>
            </Link>
          </div>
          <p className="application-private-note">Başvuru yaptıysan <Link href="/basvuru/takip">durumunu takip et ↗</Link></p>
          <p className="application-note">
            <span className="live-dot" /> Başvurular yalnızca değerlendirme
            amacıyla kullanılır.
          </p>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

export function BasvuruEkipPage() {
  const { site } = usePublicSiteData();

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="applications section-wrap page-hero"
          aria-labelledby="apply-title"
        >
          <div className="section-label">
            <span>KATILIM / EKİP</span>
            <span>DEPARTMANINI SEÇ</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">
              Bu hikâyede
              <br />
              senin de <span>yerin var.</span>
            </h2>
            <div className="application-date">
              <span>SON BAŞVURU TARİHİ</span>
              <strong>
                {formatDeadline(site.settings.applicationDeadline)}
              </strong>
            </div>
          </div>
          <div className="application-layout">
            <div className="application-intro">
              <span className="application-number">EKİP / 01 — 05</span>
              <h3>Ekibin parçası ol.</h3>
              <p>
                Sana en uygun departmanı seç. Her ekip için ayrı sorularla
                kendi sayfasından başvurunu tamamla.
              </p>
              <p className="application-private-note">
                Formu yapay zekâ kullanmadan doldurmalısın; aksi hâlde başvurun geçersiz sayılır.
              </p>
              <p className="application-private-note">
                <Link href="/basvuru">← Başka bir başvuru türü seç</Link>
              </p>
              <p className="application-private-note">
                Toplam başvuru sayacı yalnızca yönetim panelinde
                görüntülenir.
              </p>
            </div>
            <DepartmentPicker />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

export function BasvuruDelegePage() {
  const { site, siteError } = usePublicSiteData();
  const departmentInfo = applicationDepartments.DELEGE;

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="applications section-wrap page-hero"
          aria-labelledby="apply-title"
        >
          <div className="section-label">
            <span>KATILIM / DELEGE</span>
            <span>{departmentInfo.name.toLocaleUpperCase("tr-TR")}</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">
              {departmentInfo.name}
              <br />
              <span>başvurusu yap.</span>
            </h2>
            <div className="application-date">
              <span>SON BAŞVURU TARİHİ</span>
              <strong>
                {formatDeadline(site.settings.applicationDeadline)}
              </strong>
            </div>
          </div>
          <div className="application-layout">
            <div className="application-intro">
              <span className="application-number">DELEGE / 06</span>
              <h3>{departmentInfo.name}</h3>
              <p>{departmentInfo.description}</p>
              <p className="application-private-note">
                Ekip başvurusu için{" "}
                <Link href="/basvuru/ekip">departman seçim sayfasına</Link>{" "}
                dönebilirsin.
              </p>
            </div>
            <ApplicationForm
              site={site}
              siteError={siteError}
              department="DELEGE"
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

export function BasvuruDelegasyonPage() {
  const { site, siteError } = usePublicSiteData();
  const departmentInfo = applicationDepartments.DELEGASYON;
  return <><SiteHeader/><main><section className="applications section-wrap page-hero" aria-labelledby="apply-title"><div className="section-label"><span>KATILIM / DELEGASYON</span><span>OKUL VE KURUMLAR</span></div><div className="applications-heading"><h2 id="apply-title">Okul / kurum<br/><span>delegasyonu.</span></h2><div className="application-date"><span>TOPLAM ÜCRET</span><strong>{site.settings.delegationFee} TL</strong></div></div><div className="application-layout"><div className="application-intro"><span className="application-number">DELEGASYON</span><h3>{departmentInfo.name}</h3><p>{departmentInfo.description} Katılımcı listesindeki her kişi için, ödeme onayından sonra ayrı QR kodu oluşturulur.</p><p className="application-private-note"><Link href="/basvuru">← Başka bir başvuru türü seç</Link></p></div><ApplicationForm site={site} siteError={siteError} department="DELEGASYON"/></div></section></main><SiteFooter/></>;
}

export function BasvuruDepartmentPage({
  department,
}: {
  department: ApplicationDepartmentId;
}) {
  const { site, siteError } = usePublicSiteData();
  const departmentInfo = applicationDepartments[department];

  return (
    <>
      <SiteHeader />

      <main>
        <section
          className="applications section-wrap page-hero"
          aria-labelledby="apply-title"
        >
          <div className="section-label">
            <span>KATILIM / {department}</span>
            <span>{departmentInfo.name.toLocaleUpperCase("tr-TR")}</span>
          </div>
          <div className="applications-heading">
            <h2 id="apply-title">
              {departmentInfo.name}
              <br />
              <span>departmanına başvur.</span>
            </h2>
            <div className="application-date">
              <span>SON BAŞVURU TARİHİ</span>
              <strong>
                {formatDeadline(site.settings.applicationDeadline)}
              </strong>
            </div>
          </div>
          <div className="application-layout">
            <div className="application-intro">
              <span className="application-number">DEPARTMAN / {department}</span>
              <h3>{departmentInfo.name}</h3>
              <p>{departmentInfo.description}</p>
              <p className="application-private-note">
                Farklı bir departman için{" "}
                <Link href="/basvuru/ekip">departman seçim sayfasından</Link>{" "}
                seçim yapabilirsin.
              </p>
            </div>
            <ApplicationForm
              site={site}
              siteError={siteError}
              department={department}
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
