import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export default function HakkimizdaPage() {
  return (
    <>
      <SiteHeader />

      <main>
        <section className="section-wrap page-hero">
          <div className="section-label">
            <span>HAKKIMIZDA</span>
            <span>ELİS ÇALIŞTAY</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">KİMİZ?</p>
              <h1>
                Sorgulama
                <br />
                <span>Kültürü.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              ELİS “SORGULAMA” Çalıştayı 2027: Dijital çağda eleştirel düşünme, medya okuryazarlığı ve etik üzerine odaklanan bir çalıştay.
            </p>
          </div>
          <div className="about-grid">
            <div className="about-copy">
              <p className="eyebrow" style={{ color: "var(--accent)", marginBottom: "16px", fontSize: "14px", fontWeight: "600" }}>
                BİR FİKİR, BİN DEĞİŞİM
              </p>
              <h3 style={{ fontSize: "28px", marginBottom: "16px" }}>MİSYONUMUZ</h3>
              <p>
                ELİS Çalıştayı’nın misyonu; sorgulama kavramını çok boyutlu bir bakış açısıyla ele alarak gençlerin düşüncelerini, sorularını ve çözüm önerilerini özgürce ifade edebilecekleri üretken bir ortam oluşturmaktır. Bilimsel yaklaşımı toplumsal sorumlulukla buluşturarak katılımcıların eleştirel düşünme becerilerini geliştirmelerini, dijital çağda farkındalık kazanmalarını ve geleceğe yönelik somut katkılar sunmalarını amaçlıyoruz.
              </p>
              <h3 style={{ fontSize: "28px", marginBottom: "16px", marginTop: "32px" }}>VİZYONUMUZ</h3>
              <p>
                ELİS Çalıştayı’nın vizyonu; sorgulama kültürünü ulusal ve uluslararası düzeyde yaygınlaştıran, gençlerin fikirleriyle toplumsal dönüşüme yön verdiği bir düşünce ve gelişim platformu olmaktır. Gençlerin yalnızca bugünü anlamalarını değil, geleceği şekillendiren, özgün fikirler üreten ve kalıcı değerler ortaya koyan bireyler olarak yetişmelerini hedefliyoruz.
              </p>
              <Link className="underlined-link" href="/basvuru">
                Bu buluşmanın parçası ol <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <div className="about-stats" aria-label="Çalıştay başlıkları">
            <div>
              <span className="stat-number">9</span>
              <span className="stat-caption">Komisyon</span>
            </div>
            <div>
              <span className="stat-number">01</span>
              <span className="stat-caption">Tema</span>
            </div>
            <div>
              <span className="stat-number">2027</span>
              <span className="stat-caption">Yıl</span>
            </div>
            <span className="stat-aside">
              BİRLİKTE
              <br /> İLERİYE →
            </span>
          </div>
          <div className="about-grid" style={{ marginTop: 48 }}>
            <article className="about-copy">
              <h2>ELİS Çalıştayı nedir?</h2>
              <p>ELİS; gençlerin güncel meseleleri farklı disiplinlerden ele aldığı, fikirlerini tartışıp çözüm önerileri geliştirdiği bir çalıştaydır. 2027 teması “Sorgulama”; alt teması “Dijital Çağda Eleştirel Düşünme, Medya Okuryazarlığı ve Etik”tir.</p>
              <h3 style={{ marginTop: 28 }}>Kimler için?</h3>
              <p>Çalıştay, 14–23 yaş aralığındaki gençlere yöneliktir. Katılımcılar eleştirel düşünme, medya okuryazarlığı, araştırma, ekip çalışması ve fikirlerini ifade etme üzerine deneyim kazanmayı hedefler.</p>
              <h3 style={{ marginTop: 28 }}>Neden “Sorgulama”?</h3>
              <p>Dijital ortamda karşılaşılan bilgi ve iddiaları kaynak, bağlam ve etik etkileriyle değerlendirmek; komisyon tartışmalarının ortak düşünsel zeminini oluşturur.</p>
            </article>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
