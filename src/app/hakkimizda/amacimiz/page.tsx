import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import HakkimizdaTabs from "@/components/hakkimizda-tabs";

export const metadata: Metadata = {
  title: "Ne Amaçlıyoruz?",
  description: "ELİS ULUSAL FORUM'un temel amaçları ve katılımcılara sunduğu değer.",
};

export default function AmacimizPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container-narrow">
          <header className="page-header">
            <span className="eyebrow">Hakkımızda / 02</span>
            <h1>Ne Amaçlıyoruz?</h1>
            <p className="page-lead">
              Fikirlerin yalnızca konuşulduğu değil; araştırıldığı, sorgulandığı ve yapılandırıldığı bir ortam oluşturmak.
            </p>
          </header>

          <HakkimizdaTabs />

          <section className="section-block">
            <p>
              Gençlerin fikirlerini akademik disiplin çerçevesinde ele alabileceği, araştırma yapabileceği ve diplomasi becerilerini geliştirebileceği üretken bir ortam kuruyoruz. Uluslararası ilişkiler ve akademik geleneği gençlerle buluşturuyoruz.
            </p>
            <p>
              Katılımcıların, komiteler aracılığıyla akademik düşünme becerilerini geliştirmesini ve uluslararası ilişkiler alanında deneyim kazanmasını sağlıyoruz.
            </p>
          </section>

          <div className="clean-list">
            <div className="clean-row">
              <div className="clean-row-meta">
                <span className="row-index">01</span>
                <div>
                  <h2 className="clean-row-title">Akademik Derinlik</h2>
                  <p className="clean-row-sub">Her komisyon kendi çalışma başlıklarında güncel ve tarihsel perspektifler sunar.</p>
                </div>
              </div>
            </div>
            <div className="clean-row">
              <div className="clean-row-meta">
                <span className="row-index">02</span>
                <div>
                  <h2 className="clean-row-title">Diplomasi ve Müzakere</h2>
                  <p className="clean-row-sub">Katılımcılar karşıt görüşleri dinlemeyi, uzlaşı aramayı ve ortak metin üretmeyi deneyimler.</p>
                </div>
              </div>
            </div>
            <div className="clean-row">
              <div className="clean-row-meta">
                <span className="row-index">03</span>
                <div>
                  <h2 className="clean-row-title">Gençlerin Ağı</h2>
                  <p className="clean-row-sub">Farklı okullardan ve şehirlerden gençleri tek bir entelektüel çatıda buluşturur.</p>
                </div>
              </div>
            </div>
          </div>

          <section className="section-block" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <Link href="/hakkimizda/biz-kimiz" className="btn btn-secondary">← Biz Kimiz?</Link>
            <Link href="/hakkimizda/vizyon-misyon" className="btn btn-primary">Vizyon ve Misyon →</Link>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
