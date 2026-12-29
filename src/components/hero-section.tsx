"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

const europeanImages = [
  "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=1920&q=80", // Rome Colosseum
  "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1920&q=80", // Paris
  "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=1920&q=80", // Venice
  "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=1920&q=80", // Athens
];

export default function HeroSection() {
  const [currentImage, setCurrentImage] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % europeanImages.length);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className={`hero ${isVisible ? 'reveal' : ''}`}>
      <div className="hero-bg">
        <div 
          className="hero-bg-image"
          style={{
            backgroundImage: `url(${europeanImages[currentImage]})`,
            opacity: 0.2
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
