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
              ELİS Ulusal Forum olarak temel amacımız; gençlerin düşünsel gelişimlerine katkı sağlamak, akademik tartışma kültürünü yaygınlaştırmak ve onları ulusal ve uluslararası meseleler üzerine bilinçli değerlendirmeler yapmaya teşvik etmektir.
            </p>
            <p>Bu doğrultuda;</p>
          </section>

          <div className="clean-list">
            <div className="clean-row">
              <div className="clean-row-meta">
                <span className="row-index">01</span>
                <div>
                  <p className="clean-row-sub">Gençlerin araştırma, analiz ve eleştirel düşünme becerilerini geliştirmeyi,</p>
                </div>
              </div>
            </div>
            <div className="clean-row">
              <div className="clean-row-meta">
                <span className="row-index">02</span>
                <div>
                  <p className="clean-row-sub">Avrupa ve dünya gündemindeki siyasi, ekonomik, hukuki ve toplumsal gelişmeleri akademik çerçevede ele almayı,</p>
                </div>
              </div>
            </div>
            <div className="clean-row">
              <div className="clean-row-meta">
                <span className="row-index">03</span>
                <div>
                  <p className="clean-row-sub">Farklı düşünce ve bakış açıları arasında yapıcı bir diyalog ortamı oluşturmayı,</p>
                </div>
              </div>
            </div>
            <div className="clean-row">
              <div className="clean-row-meta">
                <span className="row-index">04</span>
                <div>
                  <p className="clean-row-sub">Müzakere, temsil, savunma ve diplomasi becerilerini güçlendirmeyi,</p>
                </div>
              </div>
            </div>
            <div className="clean-row">
              <div className="clean-row-meta">
                <span className="row-index">05</span>
                <div>
                  <p className="clean-row-sub">Gençlerin güncel sorunlara yönelik çözüm önerileri geliştirmelerine imkân sağlamayı,</p>
                </div>
              </div>
            </div>
            <div className="clean-row">
              <div className="clean-row-meta">
                <span className="row-index">06</span>
                <div>
                  <p className="clean-row-sub">Akademik bilgi ile gençlerin düşünsel üretimini bir araya getirmeyi amaçlıyoruz.</p>
                </div>
              </div>
            </div>
          </div>

          <section className="section-block">
            <p>
              ELİS Ulusal Forum, gençlerin yalnızca dünyayı takip ettiği değil, dünyayı anlamlandırdığı, sorguladığı ve geleceğe dair fikirler geliştirdiği bir platform olmayı hedefler.
            </p>
          </section>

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
