import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import HakkimizdaTabs from "@/components/hakkimizda-tabs";

export const metadata: Metadata = {
  title: "Ne Amaçlıyoruz?",
  description: "ELİS ÇALIŞTAY'ın temel amaçları ve katılımcılara sunduğu değer.",
};

const goals = [
  { num: "01", emoji: "🧠", tone: "tone-white", text: "Gençlerin araştırma, analiz ve eleştirel düşünme becerilerini geliştirmeyi," },
  { num: "02", emoji: "🌐", tone: "tone-sky", text: "Güncel siyasi, ekonomik, hukuki ve toplumsal gelişmeleri sorgulayıcı ve akademik bir çerçevede ele almayı," },
  { num: "03", emoji: "💬", tone: "tone-blue", text: "Farklı düşünce ve bakış açıları arasında yapıcı bir diyalog ortamı oluşturmayı," },
  { num: "04", emoji: "🤝", tone: "tone-navy", text: "Müzakere, temsil, savunma ve diplomasi becerilerini güçlendirmeyi," },
  { num: "05", emoji: "💡", tone: "tone-white", text: "Gençlerin güncel sorunlara yönelik çözüm önerileri geliştirmelerine imkân sağlamayı," },
  { num: "06", emoji: "📚", tone: "tone-sky", text: "Akademik bilgi ile gençlerin düşünsel üretimini bir araya getirmeyi amaçlıyoruz." },
];

export default function AmacimizPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container inner-bento-page">
          <section className="inner-hero-split">
            <div className="inner-hero-copy">
              <span className="eyebrow eyebrow-accent">Hakkımızda / 02</span>
              <h1>Ne Amaçlıyoruz?</h1>
              <p className="page-lead">
                Fikirlerin yalnızca konuşulduğu değil; araştırıldığı, sorgulandığı ve yapılandırıldığı bir ortam oluşturmak.
              </p>
              <HakkimizdaTabs />
            </div>

            <aside className="inner-poster-card tone-blue">
              <span className="inner-poster-badge">Temel Hedef</span>
              <h2>Sorgula, Üret, Paylaş</h2>
              <p>
                ELİS Çalıştay, gençlerin yalnızca dünyayı takip ettiği değil; anlamlandırdığı, sorguladığı ve geleceğe dair fikirler geliştirdiği bir platform olmayı hedefler.
              </p>
              <div className="inner-poster-chips">
                <span>6 Temel Amaç</span>
                <span>Akademik Derinlik</span>
              </div>
            </aside>
          </section>

          <section className="inner-cards-3" aria-label="Temel amaçlarımız">
            {goals.map((item) => (
              <article key={item.num} className={`inner-sticker-card ${item.tone}`}>
                <div className="inner-card-top">
                  <span className="row-index">{item.num}</span>
                  <span aria-hidden="true">{item.emoji}</span>
                </div>
                <p style={{ fontSize: 15, fontWeight: 700, margin: "6px 0 0" }}>{item.text}</p>
              </article>
            ))}
          </section>

          <section className="inner-cta-strip">
            <div>
              <h2>Vizyonumuzu Keşfet</h2>
              <p>Uzun vadeli hedeflerimiz ve kurumsal ilkelerimiz için devam edin.</p>
            </div>
            <div className="inner-cta-btns">
              <Link href="/hakkimizda/biz-kimiz" className="btn btn-secondary">← Biz Kimiz?</Link>
              <Link href="/hakkimizda/vizyon-misyon" className="btn btn-primary">Vizyon ve Misyon →</Link>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
