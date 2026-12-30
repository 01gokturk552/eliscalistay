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
        <div className="app-container-narrow">
          <header className="page-header">
            <span className="eyebrow">Yardım</span>
            <h1>Sıkça Sorulan Sorular</h1>
            <p className="page-lead">
              Başvuru, ödeme, delegasyon ve etkinlik akışıyla ilgili en çok sorulan soruların yanıtları.
            </p>
          </header>

          <div className="faq-list">
            {faq.map(([q, a], index) => (
              <details key={q}>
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

          <section className="section-block" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <h2 className="section-heading" style={{ marginBottom: 4 }}>Yanıtınızı bulamadınız mı?</h2>
              <p style={{ margin: 0, fontSize: 14 }}>Ekibimizle doğrudan iletişime geçebilirsiniz.</p>
            </div>
            <Link href="/iletisim" className="btn btn-primary">İletişime Geç</Link>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
