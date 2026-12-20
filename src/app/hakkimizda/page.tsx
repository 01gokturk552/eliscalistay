import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export default function HakkimizdaPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="section-wrap page-hero about-page" aria-labelledby="about-title">
          <div className="section-label"><span>HAKKIMIZDA</span><span>ELİS ÇALIŞTAY 2027</span></div>
          <div className="page-heading">
            <div><p className="eyebrow">KİMİZ?</p><h1 id="about-title">Sorgulama<br /><span>kültürü.</span></h1></div>
            <p className="page-heading-copy">Dijital çağda eleştirel düşünme, medya okuryazarlığı ve etik üzerine gençlerin fikirlerini buluşturan bağımsız bir çalıştay.</p>
          </div>
          <div className="about-values-grid">
            <article className="about-value-card"><span>01 / MİSYON</span><h2>Merak eden gençlere alan açmak.</h2><p>Gençlerin düşüncelerini, sorularını ve çözüm önerilerini özgürce paylaşabilecekleri üretken bir ortam kuruyoruz. Bilimsel yaklaşımı toplumsal sorumlulukla buluşturup eleştirel düşünme ve dijital farkındalığı destekliyoruz.</p></article>
            <article className="about-value-card"><span>02 / VİZYON</span><h2>Fikirlerle kalıcı dönüşüm yaratmak.</h2><p>Sorgulama kültürünü yaygınlaştıran, gençlerin fikirleriyle toplumsal dönüşüme yön verdiği bir düşünce ve gelişim platformu olmayı hedefliyoruz.</p></article>
          </div>
          <div className="about-stats" aria-label="Çalıştay bilgileri"><div><span className="stat-number">9</span><span className="stat-caption">Komisyon</span></div><div><span className="stat-number">01</span><span className="stat-caption">Ortak tema</span></div><div><span className="stat-number">2027</span><span className="stat-caption">Çalıştay yılı</span></div><span className="stat-aside">BİRLİKTE<br />İLERİYE →</span></div>
          <div className="about-info-grid">
            <article><span>ÇALIŞTAY</span><h2>ELİS nedir?</h2><p>Gençlerin güncel meseleleri farklı disiplinlerden ele aldığı, fikirlerini tartışıp çözüm önerileri geliştirdiği bir buluşmadır.</p></article>
            <article><span>KATILIM</span><h2>Kimler için?</h2><p>14–23 yaş aralığındaki gençlere yöneliktir. Katılımcılar araştırma, ekip çalışması ve fikirlerini ifade etme deneyimi kazanır.</p></article>
            <article><span>2027 TEMASI</span><h2>Neden sorgulama?</h2><p>Dijital ortamda karşılaşılan bilgileri kaynak, bağlam ve etik etkileriyle değerlendirmek ortak düşünsel zeminimizi oluşturur.</p></article>
          </div>
          <div className="about-cta"><p className="eyebrow">SENİN SORUN DA DEĞERLİ</p><h2>Bu buluşmanın<br />parçası ol.</h2><Link className="button button-dark" href="/basvuru">Başvuru türlerini gör <span aria-hidden="true">↗</span></Link></div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
