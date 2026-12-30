import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import HakkimizdaTabs from "@/components/hakkimizda-tabs";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "ELİS ÇALIŞTAY hakkında genel bilgiler, amaç, vizyon ve misyon.",
};

const subpages = [
  {
    index: "01",
    href: "/hakkimizda/biz-kimiz",
    title: "Biz Kimiz?",
    desc: "Gençleri akademik düşünce, araştırma, müzakere ve fikir alışverişi etrafında bir araya getiren bağımsız bir platform.",
  },
  {
    index: "02",
    href: "/hakkimizda/amacimiz",
    title: "Ne Amaçlıyoruz?",
    desc: "Akademik tartışma kültürünü yaygınlaştırmak ve ulusal/uluslararası meselelerde bilinçli değerlendirmeleri teşvik etmek.",
  },
  {
    index: "03",
    href: "/hakkimizda/vizyon-misyon",
    title: "Vizyon ve Misyon",
    desc: "Uzun vadeli hedefimiz ve kurumsal ilkelerimiz.",
  },
];

export default function HakkimizdaPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container-narrow">
          <header className="page-header">
            <span className="eyebrow">Hakkımızda</span>
            <h1>Akademik Tartışma Kültürü</h1>
            <p className="page-lead">
              ELİS Çalıştay; gençleri akademik düşünce, araştırma, müzakere ve fikir alışverişi etrafında bir araya getiren bağımsız bir düşünce ve tartışma platformudur.
            </p>
          </header>

          <HakkimizdaTabs />

          <div className="clean-list">
            {subpages.map((item) => (
              <Link key={item.href} href={item.href} className="clean-row">
                <div className="clean-row-meta">
                  <span className="row-index">{item.index}</span>
                  <div>
                    <h2 className="clean-row-title">{item.title}</h2>
                    <p className="clean-row-sub">{item.desc}</p>
                  </div>
                </div>
                <span className="clean-row-arrow" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>

          <section className="section-block">
            <span className="eyebrow">2027 Teması</span>
            <h2 className="section-heading">Sorgulama</h2>
            <p>
              2027 yılında odağımıza sorgulamayı alıyoruz. Tarih, kültür, diplomasi, hukuk, ekonomi, siyaset ve uluslararası ilişkiler alanındaki yerleşik kabulleri yeniden düşünüyor; kanıta dayalı tartışma ve eleştirel bakış açısıyla gençleri ortak bir çalıştay zemininde buluşturuyoruz.
            </p>
          </section>

          <section className="section-block" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link href="/basvuru" className="btn btn-primary">Başvuru Yap</Link>
            <Link href="/komisyonlar" className="btn btn-secondary">Komisyonları İncele</Link>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
