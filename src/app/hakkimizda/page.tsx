import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export default function HakkimizdaPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="section-wrap page-hero about-page" aria-labelledby="about-title">
          <div className="section-label"><span>HAKKIMIZDA</span><span>ELİS ULUSAL FORUM 2027</span></div>
          <div className="page-heading">
            <div><p className="eyebrow">KİMİZ?</p><h1 id="about-title">Akademik tartışma<br /><span>kültürü.</span></h1></div>
            <p className="page-heading-copy">Gençleri akademik tartışma, araştırma, diplomasi, müzakere ve fikir üretimi etrafında bir araya getiren ulusal forum.</p>
          </div>
          <div className="about-values-grid">
            <article className="about-value-card"><span>01 / MİSYON</span><h2>Akademik tartışma alanı yaratmak.</h2><p>Gençlerin fikirlerini akademik disiplin çerçevesinde ele alabileceği, araştırma yapabileceği ve diplomasi becerilerini geliştirebileceği üretken bir ortam kuruyoruz. Uluslararası ilişkiler ve akademik geleneği gençlerle buluşturuyoruz.</p></article>
            <article className="about-value-card"><span>02 / VİZYON</span><h2>Prestijli akademik forum olmak.</h2><p>Uluslararası akademik organizasyonların ciddiyeti ve kurumsal kimliği ile, gençlerin entelektüel gelişimine katkı sağlayan, prestijli bir ulusal forum olmayı hedefliyoruz.</p></article>
          </div>
          <div className="about-stats" aria-label="Forum bilgileri"><div><span className="stat-number">9</span><span className="stat-caption">Akademik Komite</span></div><div><span className="stat-number">3</span><span className="stat-caption">Gün</span></div><div><span className="stat-number">2027</span><span className="stat-caption">Forum yılı</span></div><span className="stat-aside">GENÇLERİN<br />AKADEMİK<br />FORUMU</span></div>
          <div className="about-info-grid">
            <article><span>FORUM</span><h2>ELİS ULUSAL FORUM nedir?</h2><p>Gençlerin akademik tartışma, araştırma, diplomasi ve müzakere becerilerini geliştirdiği ulusal bir forumdur. Prestijli üniversite konferanslarının ciddiyeti ve kurumsal kimliği ile düzenlenir.</p></article>
            <article><span>KATILIM</span><h2>Kimler için?</h2><p>Akademik tartışma ve diplomasiye ilgi duyan gençlere yöneliktir. Katılımcılar, komiteler aracılığıyla akademik düşünme becerilerini geliştirir ve uluslararası ilişkiler alanında deneyim kazanır.</p></article>
            <article><span>2027 TEMASI</span><h2>Neden Europe?</h2><p>Avrupa'yı tarih, kültür, diplomasi, hukuk, ekonomi, siyaset ve uluslararası ilişkiler açısından ele alıyoruz. Prestijli akademik kurumların mirasını taşıyan bir forum olarak, Avrupa'nın zengin entelektüel geleneğini gençlerle buluşturuyoruz.</p></article>
          </div>
          <div className="about-cta"><p className="eyebrow">FİKRİN DEĞERLİ</p><h2>Bu forumun<br />parçası ol.</h2><Link className="button button-dark" href="/basvuru">Başvuru türlerini gör <span aria-hidden="true">↗</span></Link></div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
