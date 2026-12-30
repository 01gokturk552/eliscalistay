import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import HakkimizdaTabs from "@/components/hakkimizda-tabs";

export const metadata: Metadata = {
  title: "Biz Kimiz?",
  description: "ELİS ÇALIŞTAY nedir ve kimler için düzenlenir?",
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
              Gençlerin akademik disiplin çerçevesinde bir araya geldiği, araştırmaya, sorgulamaya ve müzakereye dayalı bir çalıştay.
            </p>
          </header>

          <HakkimizdaTabs />

          <section className="section-block">
            <p>
              ELİS Çalıştay; gençleri akademik düşünce, araştırma, müzakere ve fikir alışverişi etrafında bir araya getiren, farklı disiplinlerden ve perspektiflerden katılımcıların ortak bir zeminde buluşmasını sağlayan bağımsız bir düşünce ve tartışma platformudur.
            </p>
            <p>
              Ulusal ve uluslararası gündemi akademik bir bakış açısıyla ele alan ELİS, gençlerin yalnızca dinleyici değil, araştıran, sorgulayan, tartışan ve fikir üreten bireyler olarak sürece aktif katılım göstermelerini esas alır.
            </p>
            <p>
              Farklı görüşlerin karşılıklı saygı çerçevesinde ifade edildiği, bilgiye dayalı tartışmaların teşvik edildiği ve akademik yaklaşımın ön planda tutulduğu bir ortam oluşturmayı hedefler.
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
