import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/site-data";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { OFFICIAL_EMAILS } from "@/lib/official-emails";

export const metadata: Metadata = {
  title: "Katılım Bilgileri | ELİS Çalıştay",
  description: "ELİS Çalıştay 2027 katılım, ücret ve iptal bilgileri.",
};
export const dynamic = "force-dynamic";

export default async function KatilimPage() {
  const { settings } = await getPublicSiteData();
  const deadline = settings.paymentDeadline
    ? new Date(`${settings.paymentDeadline}T00:00:00`).toLocaleDateString("tr-TR", { dateStyle: "long" })
    : "Açıklanmadı";

  return (
    <>
      <SiteHeader />
      <main className="section-wrap page-hero">
        <div className="section-label">
          <span>KATILIM</span>
          <span>ELİS “SORGULAMA” ÇALIŞTAYI 2027</span>
        </div>
        <div className="page-heading">
          <div>
            <p className="eyebrow">BİLGİLENDİRME</p>
            <h1>
              Katılım
              <br />
              <span>koşulları.</span>
            </h1>
          </div>
          <p className="page-heading-copy">
            Ödeme başvurular açıldığında başlayacak. Ödeme son tarihi {deadline}.
          </p>
        </div>
        <div className="info-grid">
          <article>
            <h2>Bireysel delege</h2>
            <p>{settings.delegateFee.toLocaleString("tr-TR")} TL</p>
          </article>
          <article>
            <h2>Okul/kurum delegasyonu</h2>
            <p>{settings.delegationFee.toLocaleString("tr-TR")} TL toplam</p>
          </article>
          <article>
            <h2>Ücrete dahil hizmetler</h2>
            <p>{settings.includedServices || "Henüz açıklanmadı."}</p>
          </article>
          <article>
            <h2>Ödeme yöntemleri</h2>
            <p>{settings.paymentMethods || "Havale / EFT"}</p>
          </article>
          <article>
            <h2>İade ve iptal</h2>
            <p>{settings.refundPolicy || "Koşullar henüz açıklanmadı."}</p>
          </article>
        </div>
        <p className="application-private-note">
          Ödeme yalnızca başvurusu kabul edilen delegeler için açılır. QR yaka kartı, banka transferi kontrol edildikten sonra oluşturulur. Ödeme ve ücret soruları için{" "}
          <a href={`mailto:${OFFICIAL_EMAILS.finance.address}`} style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3 }}>
            {OFFICIAL_EMAILS.finance.address}
          </a>
          {" "}(Finans Ekibi), genel etkinlik soruları için{" "}
          <a href={`mailto:${OFFICIAL_EMAILS.event.address}`} style={{ color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3 }}>
            {OFFICIAL_EMAILS.event.address}
          </a>
          {" "}(Etkinlik Yönetimi).
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
