"use client";

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useEffect } from "react";

function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );

    document.querySelectorAll(".reveal-on-scroll, .reveal-fade, .reveal-scale, .about-info-grid").forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);
}

export default function HakkimizdaPage() {
  useScrollReveal();
  return (
    <>
      <SiteHeader />
      <main>
        <section className="section-wrap page-hero about-page" aria-labelledby="about-title">
          <div className="section-label"><span>HAKKIMIZDA</span><span>ELİS ULUSAL FORUM 2027</span></div>
          <div className="page-heading">
            <div><p className="eyebrow">KİMİZ?</p><h1 id="about-title">Akademik tartışma<br /><span>kültürü.</span></h1></div>
            <p className="page-heading-copy">Gençleri akademik tartışma, araştırma, diplomasi, müzakere ve fikir üretimi etrafında bir araya getiren ulusal forum.</p>
          </div>

          {/* Bölüm 1: Biz Kimiz */}
          <div className="about-section-block reveal-on-scroll">
            <div className="about-section-header">
              <span className="about-section-number">01</span>
              <h2>Biz Kimiz?</h2>
            </div>
            <div className="about-section-content">
              <p>ELİS ULUSAL FORUM, gençlerin akademik tartışma, araştırma, diplomasi ve müzakere becerilerini geliştirdiği ulusal bir forumdur. Prestijli üniversite konferanslarının ciddiyeti ve kurumsal kimliği ile düzenlenir.</p>
              <p>Akademik tartışma ve diplomasiye ilgi duyan gençlere yöneliktir. Katılımcılar, komiteler aracılığıyla akademik düşünme becerilerini geliştirir ve uluslararası ilişkiler alanında deneyim kazanır.</p>
            </div>
          </div>

          {/* Bölüm 2: Ne Amaçlıyoruz */}
          <div className="about-section-block reveal-on-scroll">
            <div className="about-section-header">
              <span className="about-section-number">02</span>
              <h2>Ne Amaçlıyoruz?</h2>
            </div>
            <div className="about-section-content">
              <p>Gençlerin fikirlerini akademik disiplin çerçevesinde ele alabileceği, araştırma yapabileceği ve diplomasi becerilerini geliştirebileceği üretken bir ortam kuruyoruz. Uluslararası ilişkiler ve akademik geleneği gençlerle buluşturuyoruz.</p>
              <p>Katılımcıların, komiteler aracılığıyla akademik düşünme becerilerini geliştirmesini ve uluslararası ilişkiler alanında deneyim kazanmasını sağlıyoruz.</p>
            </div>
          </div>

          {/* Bölüm 3: Vizyon ve Misyon */}
          <div className="about-section-block reveal-on-scroll">
            <div className="about-section-header">
              <span className="about-section-number">03</span>
              <h2>Vizyon ve Misyon</h2>
            </div>
            <div className="about-section-content">
              <div className="about-vision-mission-grid">
                <article className="about-vision-card">
                  <span className="vision-label">VİZYON</span>
                  <h3>Prestijli akademik forum olmak.</h3>
                  <p>Uluslararası akademik organizasyonların ciddiyeti ve kurumsal kimliği ile, gençlerin entelektüel gelişimine katkı sağlayan, prestijli bir ulusal forum olmayı hedefliyoruz.</p>
                </article>
                <article className="about-mission-card">
                  <span className="mission-label">MİSYON</span>
                  <h3>Akademik tartışma alanı yaratmak.</h3>
                  <p>Gençlerin fikirlerini akademik disiplin çerçevesinde ele alabileceği, araştırma yapabileceği ve diplomasi becerilerini geliştirebileceği üretken bir ortam kuruyoruz.</p>
                </article>
              </div>
            </div>
          </div>

          {/* 2027 Teması */}
          <div className="about-section-block about-theme-block reveal-on-scroll">
            <div className="about-section-header">
              <span className="about-section-number">04</span>
              <h2>2027 Teması: Europe</h2>
            </div>
            <div className="about-section-content">
              <p>Avrupa'yı tarih, kültür, diplomasi, hukuk, ekonomi, siyaset ve uluslararası ilişkiler açısından ele alıyoruz. Prestijli akademik kurumların mirasını taşıyan bir forum olarak, Avrupa'nın zengin entelektüel geleneğini gençlerle buluşturuyoruz.</p>
            </div>
          </div>

          <div className="about-stats" aria-label="Forum bilgileri"><div><span className="stat-number">9</span><span className="stat-caption">Akademik Komite</span></div><div><span className="stat-number">3</span><span className="stat-caption">Gün</span></div><div><span className="stat-number">2027</span><span className="stat-caption">Forum yılı</span></div><span className="stat-aside">GENÇLERİN<br />AKADEMİK<br />FORUMU</span></div>
          <div className="about-cta"><p className="eyebrow">FİKRİN DEĞERLİ</p><h2>Bu forumun<br />parçası ol.</h2><Link className="button button-dark" href="/basvuru">Başvuru türlerini gör <span aria-hidden="true">↗</span></Link></div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
