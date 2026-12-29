"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

const HERO_BG_IMAGE = "/elis-bg.jpg";

export default function HeroSection() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <section className={`hero ${isVisible ? 'reveal' : ''}`}>
      <div className="hero-bg">
        <div
          className="hero-bg-image"
          style={{
            backgroundImage: `url(${HERO_BG_IMAGE})`,
            opacity: 0.35
          }}
        />
        <div className="hero-overlay" />
      </div>

      <div className="hero-content">
        <p className="hero-eyebrow">ELİS “SORGULAMA” ÇALIŞTAYI 2027</p>
        <h1>
          ELİS
          <span>ÇALIŞTAY</span>
        </h1>
        <p className="hero-subtitle">
          Uluslararası perspektif, akademik düşünce ve güçlü fikirlerin buluşma noktası.
        </p>

        <div className="hero-info">
          <div className="hero-info-item">
            <div className="hero-info-label">TARİH</div>
            <div className="hero-info-value">23–25 Haziran 2027</div>
          </div>
          <div className="hero-info-item">
            <div className="hero-info-label">LOKASYON</div>
            <div className="hero-info-value">Yakında</div>
          </div>
          <div className="hero-info-item">
            <div className="hero-info-label">SÜRE</div>
            <div className="hero-info-value">3 Gün</div>
          </div>
        </div>

        <div className="hero-actions">
          <Link className="button button-primary" href="/basvuru/delege">
            Delege Başvurusu
          </Link>
          <Link className="button button-secondary" href="/basvuru/ekip">
            Organizasyon Ekibine Katıl
          </Link>
        </div>
      </div>
    </section>
  );
}
