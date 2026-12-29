import { getSql } from "@/lib/db";
import { isGenericLegalPlaceholder, legalDrafts } from "@/lib/legal-drafts";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
export default async function LegalContentPage({ slug }: { slug: keyof typeof legalDrafts }) {
  let content = legalDrafts[slug];
  try { const sql = getSql(); const rows = await sql`SELECT title, body FROM legal_pages WHERE slug = ${slug} LIMIT 1`; if (rows[0] && !isGenericLegalPlaceholder(String(rows[0].body))) content = { title: String(rows[0].title), body: String(rows[0].body) }; } catch (error) { console.error("Hukuki sayfa içeriği yüklenemedi.", error); }
  return <><SiteHeader/><main className="section-wrap page-hero"><div className="section-label"><span>ELİS “SORGULAMA” ÇALIŞTAYI 2027</span><span>BİLGİLENDİRME</span></div><div className="page-heading"><div><p className="eyebrow">BİLGİLENDİRME METNİ</p><h1>{content.title}</h1></div></div><article className="legal-draft">{content.body.split(/\n\n+/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}<small>Bu sayfa taslak bilgilendirme alanıdır. Köşeli parantezli bölümler tamamlanmalı ve gerçek süreçlerle doğrulanmalıdır. KVKK Kurulunun aydınlatma ilkeleri gereği kurum, veri işleme amaçları, hukuki sebepleri ve aktarımları somut biçimde açıklamalıdır.</small></article></main><SiteFooter/></>;
}
