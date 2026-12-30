import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import HakkimizdaTabs from "@/components/hakkimizda-tabs";

export const metadata: Metadata = {
  title: "Vizyon ve Misyon",
  description: "ELİS ÇALIŞTAY vizyonu ve misyonu.",
};

export default function VizyonMisyonPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container inner-bento-page">
          <section className="inner-hero-split">
            <div className="inner-hero-copy">
              <span className="eyebrow eyebrow-accent">Hakkımızda / 03</span>
              <h1>Vizyon ve Misyon</h1>
              <p className="page-lead">
                Kurumsal ciddiyet ve gençlerin enerjisini aynı çerçevede buluşturan temel ilkelerimiz.
              </p>
              <HakkimizdaTabs />
            </div>

            <aside className="inner-poster-card tone-navy">
              <span className="inner-poster-badge">İlkelerimiz</span>
              <h2>Bilim, Sorgulama ve Uzlaşı</h2>
              <p>
                Farklı fikirlerin özgürce ifade edilebildiği, kanıta dayalı ve karşılıklı saygıyı esas alan bir çalıştay kültürü inşa ediyoruz.
              </p>
              <div className="inner-poster-chips">
                <span>2027 · Sorgulama</span>
                <span>2 Gün</span>
              </div>
            </aside>
          </section>

          <section className="inner-hero-split">
            <article className="inner-sticker-card tone-sky">
              <div className="inner-card-top">
                <span className="eyebrow" style={{ marginBottom: 0 }}>Vizyon</span>
                <span aria-hidden="true">🔭</span>
              </div>
              <h2>Prestijli akademik çalıştay olmak.</h2>
              <p>
                ELİS Çalıştay olarak vizyonumuz; gençlerin akademik birikimlerini, eleştirel düşünme becerilerini ve entelektüel perspektiflerini geliştirebildikleri, farklı görüşlerin bilimsel ve yapıcı bir zeminde buluştuğu, ulusal ve uluslararası meselelerin çok yönlü değerlendirildiği öncü bir düşünce ve tartışma platformu olmaktır.
              </p>
              <p>
                Gençlerin yalnızca bugünün meselelerini anlamalarını değil, geleceğin toplumsal, siyasal, ekonomik ve kültürel gelişmelerine yön verebilecek donanıma sahip bireyler olarak yetişmelerini hedefliyoruz.
              </p>
            </article>

            <article className="inner-sticker-card tone-white">
              <div className="inner-card-top">
                <span className="eyebrow" style={{ marginBottom: 0 }}>Misyon</span>
                <span aria-hidden="true">🎯</span>
              </div>
              <h2>Akademik tartışma alanı yaratmak.</h2>
              <p>
                ELİS Çalıştay&apos;ın misyonu; gençleri güncel ve tarihsel meseleler üzerine araştırmaya, sorgulamaya, tartışmaya ve çözüm üretmeye teşvik eden akademik bir ortam oluşturmaktır.
              </p>
              <p>
                Farklı fikirlerin özgürce ifade edilebildiği, bilgiye ve bilimsel temellere dayanan, karşılıklı saygı ve uzlaşı kültürünü esas alan bir platform oluşturarak gençlerin fikirlerini somut çıktılara dönüştürmelerine imkân tanıyoruz.
              </p>
            </article>
          </section>

          <section className="inner-cta-strip">
            <div>
              <h2>Çalıştaya Katılmaya Hazır Mısın?</h2>
              <p>Başvuru seçeneklerini ve komiteleri hemen incele.</p>
            </div>
            <div className="inner-cta-btns">
              <Link href="/hakkimizda/amacimiz" className="btn btn-secondary">← Ne Amaçlıyoruz?</Link>
              <Link href="/komiteler" className="btn btn-secondary">Komiteler</Link>
              <Link href="/basvuru" className="btn btn-primary">Başvuru Yap →</Link>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
