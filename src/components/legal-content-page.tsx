import { getSql } from "@/lib/db";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
const defaults: Record<string, { title: string; body: string }> = {
  privacy: { title: "Gizlilik Politikası", body: "Bu metin organizasyon tarafından gerçek veri işleme süreçlerine göre tamamlanıp gözden geçirilmelidir." },
  cookies: { title: "Çerez Politikası", body: "Kullanılan çerez türleri, amaçları ve saklama süreleri organizasyon tarafından açıklanmalıdır." },
  terms: { title: "Kullanım Koşulları", body: "Bu koşullar yayımlanmadan önce organizasyon tarafından belirlenmeli ve gözden geçirilmelidir." },
  "photo-video": { title: "Fotoğraf ve Video Bilgilendirmesi", body: "Etkinlikte fotoğraf ve video kaydı kullanımı ve ilgili tercihler organizasyon tarafından açıklanmalıdır." },
  "guardian-consent": { title: "Veli İzni", body: "18 yaşından küçük katılımcılar için gerekli veli izin süreci ve belgeler organizasyon tarafından açıklanmalıdır." },
};
export default async function LegalContentPage({ slug }: { slug: keyof typeof defaults }) {
  let content = defaults[slug];
  try { const sql = getSql(); const rows = await sql`SELECT title, body FROM legal_pages WHERE slug = ${slug} LIMIT 1`; if (rows[0]) content = { title: String(rows[0].title), body: String(rows[0].body) }; } catch (error) { console.error("Hukuki sayfa içeriği yüklenemedi.", error); }
  return <><SiteHeader/><main className="section-wrap page-hero"><div className="section-label"><span>ELİS ÇALIŞTAYI 2027</span><span>BİLGİLENDİRME</span></div><div className="page-heading"><div><p className="eyebrow">BİLGİLENDİRME METNİ</p><h1>{content.title}</h1></div></div><article className="legal-draft"><p>{content.body}</p><small>Bu sayfa taslak bilgilendirme alanıdır. Kurumun gerçek süreçleriyle karşılaştırılmadan ve gerekli uzman incelemesi yapılmadan hukuki uygunluk iddiası taşımaz.</small></article></main><SiteFooter/></>;
}
