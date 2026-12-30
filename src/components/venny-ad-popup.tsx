"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import "../app/venny-ad.css";

const STORAGE_KEY = "venny_studio_ad_dismissed_v1";
const HIDDEN_PREFIXES = ["/admin", "/giris", "/kayit", "/katilimci", "/sertifika"];

export default function VennyAdPopup() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const shouldHideOnRoute = HIDDEN_PREFIXES.some((prefix) => pathname?.startsWith(prefix));

  useEffect(() => {
    if (shouldHideOnRoute) {
      setVisible(false);
      return;
    }

    try {
      if (window.sessionStorage.getItem(STORAGE_KEY) === "1") {
        return;
      }
    } catch {
      // sessionStorage erişimi kapalıysa yine de göster
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [shouldHideOnRoute]);

  const handleClose = () => {
    setClosing(true);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // yoksay
    }
    window.setTimeout(() => {
      setVisible(false);
      setClosing(false);
    }, 200);
  };

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible]);

  if (!visible || shouldHideOnRoute) return null;

  return (
    <div
      className={`venny-ad-backdrop${closing ? " is-closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="venny-ad-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className={`venny-ad-card${closing ? " is-closing" : ""}`}>
        <button
          type="button"
          className="venny-ad-close"
          onClick={handleClose}
          aria-label="Reklamı kapat"
          title="Kapat"
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="venny-ad-kicker">
          <span className="venny-ad-dot" aria-hidden="true" />
          WEB TASARIM &amp; DİJİTAL STÜDYO
        </div>

        <div className="venny-ad-logo-wrap">
          {!logoFailed ? (
            <img
              src="/venny-studio-logo.png"
              alt="Venny Studio"
              className="venny-ad-logo"
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <div className="venny-ad-logo-fallback">
              <span className="venny-ad-logo-v">V</span>
              <span className="venny-ad-logo-text">VENNY STUDIO</span>
            </div>
          )}
        </div>

        <h2 id="venny-ad-title" className="venny-ad-title">
          Site mi yaptırmak istiyorsunuz?
        </h2>

        <p className="venny-ad-desc">
          O zaman <strong>Venny Studio</strong> sizinle! Etkinlik, marka veya işletmeniz için
          modern, hızlı ve dikkat çekici web sitelerini birlikte hayata geçirelim.
        </p>

        <div className="venny-ad-tags" aria-label="Venny Studio özellikleri">
          <span>Özel Tasarım</span>
          <span>Mobil Uyumlu</span>
          <span>Hızlı Teslim</span>
        </div>

        <div className="venny-ad-actions">
          <button type="button" className="venny-ad-cta" onClick={handleClose}>
            Harika, Siteye Geç
          </button>
        </div>

        <p className="venny-ad-footnote">
          Bu platform <strong>Venny Studio</strong> tarafından tasarlandı.
        </p>
      </div>
    </div>
  );
}
