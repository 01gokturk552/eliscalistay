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
              Uluslararası akademik organizasyonların ciddiyeti ve kurumsal kimliği ile, gençlerin entelektüel gelişimine katkı sağlayan, prestijli bir ulusal forum olmayı hedefliyoruz.
            </p>
          </section>

          <section className="section-block">
            <span className="eyebrow">Misyon</span>
            <h2 className="section-heading">Akademik tartışma alanı yaratmak.</h2>
            <p>
              Gençlerin fikirlerini akademik disiplin çerçevesinde ele alabileceği, araştırma yapabileceği ve diplomasi becerilerini geliştirebileceği üretken bir ortam kuruyoruz.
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
