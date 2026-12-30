import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteData } from "@/lib/site-data";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: "Sıkça Sorulan Sorular",
  description: "ELİS ÇALIŞTAY başvuru ve çalıştay hakkında sıkça sorulan sorular.",
};
export const dynamic = "force-dynamic";

export default async function SssPage() {
  const { settings } = await getPublicSiteData();
  const faq = [
    ["ELİS ÇALIŞTAY nedir?", "Gençleri akademik tartışma, araştırma, diplomasi, müzakere ve fikir üretimi etrafında bir araya getiren çalıştaydır."],
    ["2027 teması nedir?", "Sorgulama: Tarih, kültür, diplomasi, hukuk, ekonomi, siyaset ve uluslararası ilişkiler alanındaki yerleşik kabulleri eleştirel bakış açısıyla ve kanıta dayalı olarak yeniden ele alıyoruz."],
    ["Kimler başvurabilir?", "Çalıştay delege katılımı akademik tartışma, sorgulama ve diplomasiye ilgi duyan gençlere yöneliktir. Ekip başvurularında departman koşullarını başvuru sayfasında görebilirsin."],
    ["Etkinlik ne zaman ve nerede?", `${settings.eventDate} · ${settings.venue}`],
    ["Delege ve delegasyon ücreti ne kadar?", `Bireysel delege ücreti ${settings.delegateFee} TL, okul/kurum delegasyon ücreti ${settings.delegationFee} TL'dir. Ücrete dahil olanlar: ${settings.includedServices || "Çalıştay öncesinde duyurulacaktır."}`],
    ["Ödemeyi ne zaman yapmalıyım?", `${settings.paymentDeadline || settings.paymentMethods || "Ödeme bilgileri kabul bildirimiyle paylaşılır."} Ödeme, başvuru kabul edildikten sonra yapılır.`],
    ["Başvurum kabul edilince nasıl haber alırım?", "Başvuruda verdiğin e-posta adresini takip et. Kabul bildirimi ve ödeme adımları bu adrese gönderilir."],
    ["İade koşulları nelerdir?", settings.refundPolicy || "İptal ve iade koşulları kabul bildirimiyle paylaşılır."],
    ["Delegasyona yeni katılımcı ekleyebilir miyim?", "Evet. Delegasyon formundaki 'Yeni katılımcı ekle' düğmesiyle 5–20 kişi arasında katılımcı ekleyebilirsin."],
    ["Programı nereden takip edebilirim?", "Program kesinleştikçe Program sayfasında yayımlanır."],
  ];

  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container inner-bento-page">
          <div className="inner-help-layout">
            <aside className="inner-poster-card tone-navy inner-help-sticky">
              <span className="inner-poster-badge">Yardım Merkezi</span>
              <h1>Sıkça Sorulan Sorular</h1>
              <p>
                Başvuru, ödeme, delegasyon ve 2 günlük çalıştay akışıyla ilgili en çok merak edilen yanıtları burada topladık.
              </p>
              <div className="inner-poster-chips">
                <span>{settings.eventDate || "2–3 Ekim 2027"}</span>
                <span>{settings.venue || "Yakında"}</span>
                <span>eliscalistay@gmail.com</span>
              </div>
              <div className="inner-cta-btns" style={{ marginTop: 8 }}>
                <Link href="/iletisim" className="btn btn-primary btn-sm">İletişime Geç</Link>
                <Link href="/basvuru" className="btn btn-secondary btn-sm">Başvurular</Link>
              </div>
            </aside>

            <div className="faq-list inner-faq-grid">
              {faq.map(([q, a], index) => (
                <details key={q} className="inner-faq-card">
                  <summary>
                    <span className="faq-summary-left">
                      <span className="row-index">{String(index + 1).padStart(2, "0")}</span>
                      <span>{q}</span>
                    </span>
                    <span className="faq-plus" aria-hidden="true">+</span>
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
