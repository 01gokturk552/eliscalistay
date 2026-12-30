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
        <div className="app-container inner-bento-page">
          {/* Üst Asimetrik Hero + 2027 Teması Poster Kartı */}
          <section className="inner-hero-split">
            <div className="inner-hero-copy">
              <span className="eyebrow eyebrow-accent">Hakkımızda</span>
              <h1>Akademik Tartışma Kültürü</h1>
              <p className="page-lead">
                ELİS Çalıştay; gençleri akademik düşünce, araştırma, sorgulama, müzakere ve fikir alışverişi etrafında bir araya getiren bağımsız bir düşünce ve tartışma platformudur.
              </p>
              <HakkimizdaTabs />
            </div>

            <aside className="inner-poster-card tone-navy" aria-label="2027 Teması">
              <span className="inner-poster-badge">2027 Teması</span>
              <h2>Sorgulama</h2>
              <p>
                Tarih, kültür, diplomasi, hukuk, ekonomi, siyaset ve uluslararası ilişkiler alanındaki yerleşik kabulleri kanıta dayalı tartışma ve eleştirel bakış açısıyla yeniden düşünüyoruz.
              </p>
              <div className="inner-poster-chips">
                <span>2–3 Ekim 2027</span>
                <span>2 Gün</span>
                <span>Yakında</span>
              </div>
            </aside>
          </section>

          {/* 4'lü Mini İstatistik Şeridi */}
          <section className="inner-mini-stats" aria-label="Rakamlarla ELİS">
            <div className="inner-stat-pill tone-blue">
              <strong>300+</strong>
              <span>Delege</span>
            </div>
            <div className="inner-stat-pill tone-navy">
              <strong>100</strong>
              <span>Ekip Üyesi</span>
            </div>
            <div className="inner-stat-pill tone-sky">
              <strong>9</strong>
              <span>Akademik Komite</span>
            </div>
            <div className="inner-stat-pill tone-white">
              <strong>2</strong>
              <span>Dolu Dolu Gün</span>
            </div>
          </section>

          {/* 3'lü Sticker Alt Sayfa Kartları */}
          <section className="inner-cards-3">
            {subpages.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                className={`inner-sticker-card ${idx === 1 ? "tone-sky" : idx === 2 ? "tone-blue" : "tone-white"}`}
              >
                <div className="inner-card-top">
                  <span className="row-index">{item.index}</span>
                  <span aria-hidden="true">↗</span>
                </div>
                <h2>{item.title}</h2>
                <p>{item.desc}</p>
                <span className="inner-card-cta">İncele →</span>
              </Link>
            ))}
          </section>

          {/* Alt Aksiyon Şeridi */}
          <section className="inner-cta-strip">
            <div>
              <h2>Çalıştayın Bir Parçası Ol</h2>
              <p>Başvuru durumunu kontrol et, komiteleri keşfet ya da doğrudan iletişime geç.</p>
            </div>
            <div className="inner-cta-btns">
              <Link href="/basvuru" className="btn btn-primary">Başvuru Yap</Link>
              <Link href="/komisyonlar" className="btn btn-secondary">Komiteleri İncele</Link>
              <Link href="/program" className="btn btn-secondary">Programı Gör</Link>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
