import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import HakkimizdaTabs from "@/components/hakkimizda-tabs";

export const metadata: Metadata = {
  title: "Vizyon ve Misyon",
  description: "ELİS ULUSAL FORUM vizyonu ve misyonu.",
};

export default function VizyonMisyonPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container-narrow">
          <header className="page-header">
            <span className="eyebrow">Hakkımızda / 03</span>
            <h1>Vizyon ve Misyon</h1>
            <p className="page-lead">
              Kurumsal ciddiyet ve gençlerin enerjisini aynı çerçevede buluşturan temel ilkelerimiz.
            </p>
          </header>

          <HakkimizdaTabs />

          <section className="section-block">
            <span className="eyebrow">Vizyon</span>
            <h2 className="section-heading">Prestijli akademik forum olmak.</h2>
            <p>
              ELİS Ulusal Forum olarak vizyonumuz; gençlerin akademik birikimlerini, eleştirel düşünme becerilerini ve entelektüel perspektiflerini geliştirebildikleri, farklı görüşlerin bilimsel ve yapıcı bir zeminde buluştuğu, ulusal ve uluslararası meselelerin çok yönlü değerlendirildiği öncü bir düşünce ve tartışma platformu olmaktır.
            </p>
            <p>
              Gençlerin yalnızca bugünün meselelerini anlamalarını değil, geleceğin toplumsal, siyasal, ekonomik ve kültürel gelişmelerine yön verebilecek donanıma sahip bireyler olarak yetişmelerini hedefliyoruz.
            </p>
          </section>

          <section className="section-block">
            <span className="eyebrow">Misyon</span>
            <h2 className="section-heading">Akademik tartışma alanı yaratmak.</h2>
            <p>
              ELİS Ulusal Forum&apos;un misyonu; gençleri güncel ve tarihsel meseleler üzerine araştırmaya, sorgulamaya, tartışmaya ve çözüm üretmeye teşvik eden akademik bir ortam oluşturmaktır.
            </p>
            <p>
              Bu doğrultuda farklı disiplinlerden gelen katılımcıları ortak bir düşünsel zeminde buluşturmayı, akademik tartışma kültürünü yaygınlaştırmayı, eleştirel düşünceyi güçlendirmeyi ve gençlerin toplumsal meselelere bilinçli bir perspektifle yaklaşmalarını sağlamayı amaçlıyoruz.
            </p>
            <p>
              Farklı fikirlerin özgürce ifade edilebildiği, bilgiye ve bilimsel temellere dayanan, karşılıklı saygı ve uzlaşı kültürünü esas alan bir platform oluşturarak gençlerin fikirlerini somut çıktılara dönüştürmelerine imkân tanıyoruz.
            </p>
          </section>

          <section className="section-block" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <Link href="/hakkimizda/amacimiz" className="btn btn-secondary">← Ne Amaçlıyoruz?</Link>
            <Link href="/basvuru" className="btn btn-primary">Başvuru Yap →</Link>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
