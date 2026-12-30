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
        <div className="app-container inner-bento-page">
          <section className="inner-hero-split">
            <div className="inner-hero-copy">
              <span className="eyebrow eyebrow-accent">Hakkımızda / 01</span>
              <h1>Biz Kimiz?</h1>
              <p className="page-lead">
                Gençlerin akademik disiplin çerçevesinde bir araya geldiği, araştırmaya, sorgulamaya ve müzakereye dayalı bir çalıştay.
              </p>
              <HakkimizdaTabs />
            </div>

            <aside className="inner-poster-card tone-navy">
              <span className="inner-poster-badge">ELİS Çalıştay</span>
              <h2>Düşünen, Sorgulayan Gençlik</h2>
              <p>
                Farklı disiplinlerden katılımcıları ortak bir zeminde buluşturan, bağımsız düşünce ve tartışma platformu.
              </p>
              <div className="inner-poster-chips">
                <span>Bağımsız Platform</span>
                <span>2–3 Ekim 2027</span>
                <span>2 Gün</span>
              </div>
            </aside>
          </section>

          <section className="inner-cards-3">
            <article className="inner-sticker-card tone-white">
              <div className="inner-card-top">
                <span className="row-index">01</span>
                <span>🤝</span>
              </div>
              <h2>Ortak Zemin</h2>
              <p>
                ELİS Çalıştay; gençleri akademik düşünce, araştırma, müzakere ve fikir alışverişi etrafında bir araya getiren bağımsız bir platformdur.
              </p>
            </article>
            <article className="inner-sticker-card tone-sky">
              <div className="inner-card-top">
                <span className="row-index">02</span>
                <span>🔍</span>
              </div>
              <h2>Aktif Katılım</h2>
              <p>
                Güncel gündemi akademik bir bakış açısıyla ele alır; gençlerin yalnızca dinleyici değil, araştıran, sorgulayan ve fikir üreten bireyler olmasını esas alır.
              </p>
            </article>
            <article className="inner-sticker-card tone-blue">
              <div className="inner-card-top">
                <span className="row-index">03</span>
                <span>💬</span>
              </div>
              <h2>Saygılı Tartışma</h2>
              <p>
                Farklı görüşlerin karşılıklı saygı çerçevesinde ifade edildiği, bilgiye dayalı tartışmaların teşvik edildiği nitelikli bir ortam kurar.
              </p>
            </article>
          </section>

          <section className="inner-cta-strip">
            <div>
              <h2>Bir Sonraki Adım</h2>
              <p>Hedeflerimizi ve vizyonumuzu incelemeye devam edin.</p>
            </div>
            <div className="inner-cta-btns">
              <Link href="/hakkimizda" className="btn btn-secondary">← Genel Bakış</Link>
              <Link href="/hakkimizda/amacimiz" className="btn btn-primary">Ne Amaçlıyoruz? →</Link>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
