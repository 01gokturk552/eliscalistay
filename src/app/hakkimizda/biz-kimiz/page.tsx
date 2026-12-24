import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import HakkimizdaTabs from "@/components/hakkimizda-tabs";

export const metadata: Metadata = {
  title: "Biz Kimiz?",
  description: "ELİS ULUSAL FORUM nedir ve kimler için düzenlenir?",
};

export default function BizKimizPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container-narrow">
          <header className="page-header">
            <span className="eyebrow">Hakkımızda / 01</span>
            <h1>Biz Kimiz?</h1>
            <p className="page-lead">
              Gençlerin akademik disiplin çerçevesinde bir araya geldiği, araştırmaya ve müzakereye dayalı ulusal bir forum.
            </p>
          </header>

          <HakkimizdaTabs />

          <section className="section-block">
            <p>
              ELİS ULUSAL FORUM, gençlerin akademik tartışma, araştırma, diplomasi ve müzakere becerilerini geliştirdiği ulusal bir forumdur. Prestijli üniversite konferanslarının ciddiyeti ve kurumsal kimliği ile düzenlenir.
            </p>
            <p>
              Akademik tartışma ve diplomasiye ilgi duyan gençlere yöneliktir. Katılımcılar, komiteler aracılığıyla akademik düşünme becerilerini geliştirir ve uluslararası ilişkiler alanında deneyim kazanır.
            </p>
          </section>

          <section className="section-block" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <Link href="/hakkimizda" className="btn btn-secondary">← Genel Bakış</Link>
            <Link href="/hakkimizda/amacimiz" className="btn btn-primary">Ne Amaçlıyoruz? →</Link>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
