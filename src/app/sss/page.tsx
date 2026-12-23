import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteData } from "@/lib/site-data";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
export const metadata: Metadata = { title: "Sıkça Sorulan Sorular | ELİS ULUSAL FORUM", description: "ELİS ULUSAL FORUM başvuru ve forum hakkında sıkça sorulan sorular." };
export const dynamic = "force-dynamic";
export default async function SssPage() {
  const { settings } = await getPublicSiteData();
  const faq = [
    ["ELİS ULUSAL FORUM nedir?", "Gençleri akademik tartışma, araştırma, diplomasi, müzakere ve fikir üretimi etrafında bir araya getiren ulusal bir forumdur."],
    ["2027 teması nedir?", "Europe: Avrupa'yı tarih, kültür, diplomasi, hukuk, ekonomi, siyaset ve uluslararası ilişkiler açısından ele alıyoruz."],
    ["Kimler başvurabilir?", "Forum delege katılımı akademik tartışma ve diplomasiye ilgi duyan gençlere yöneliktir. Ekip başvurularında departman koşullarını başvuru sayfasında görebilirsin."],
    ["Etkinlik ne zaman ve nerede?", `${settings.eventDate} · ${settings.venue}`],
    ["Delege ve delegasyon ücreti ne kadar?", `Bireysel delege ücreti ${settings.delegateFee} TL, okul/kurum delegasyon ücreti ${settings.delegationFee} TL'dir. Ücrete dahil olanlar: ${settings.includedServices || "Forum öncesinde duyurulacaktır."}`],
    ["Ödemeyi ne zaman yapmalıyım?", `${settings.paymentDeadline || settings.paymentMethods || "Ödeme bilgileri kabul bildirimiyle paylaşılır."} Ödeme, başvuru kabul edildikten sonra yapılır.`],
    ["Başvurum kabul edilince nasıl haber alırım?", "Başvuruda verdiğin e-posta adresini takip et. Kabul bildirimi ve ödeme adımları bu adrese gönderilir."],
    ["İade koşulları nelerdir?", settings.refundPolicy || "İptal ve iade koşulları kabul bildirimiyle paylaşılır."],
    ["Delegasyona yeni katılımcı ekleyebilir miyim?", "Evet. Delegasyon formundaki 'Yeni katılımcı ekle' düğmesiyle 5–20 kişi arasında katılımcı ekleyebilirsin."],
    ["Programı nereden takip edebilirim?", "Program kesinleştikçe Etkinlik Programı sayfasında yayımlanır."],
  ];
  return <><SiteHeader/><main className="section-wrap page-hero faq-page"><div className="section-label"><span>YARDIM</span><span>SIKÇA SORULAN SORULAR</span></div><div className="page-heading"><div><p className="eyebrow">MERAK ETTİKLERİN</p><h1>Yanıtlar<br/><span>burada.</span></h1></div><p className="page-heading-copy">Başvuru, ödeme ve forum akışıyla ilgili sık sorulanları derledik.</p></div><div className="faq-list">{faq.map(([q,a], index)=><details key={q}><summary><span>{String(index + 1).padStart(2,"0")}</span>{q}<b aria-hidden="true">+</b></summary><p>{a}</p></details>)}</div><div className="faq-contact"><div><p className="eyebrow">YANITINI BULAMADIN MI?</p><h2>Bize yaz.</h2></div><Link className="button button-dark" href="/iletisim">İletişime geç <span aria-hidden="true">↗</span></Link></div></main><SiteFooter/></>;
}
