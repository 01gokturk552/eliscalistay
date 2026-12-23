"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navLinks = [
  { href: "/", label: "Ana Sayfa" },
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/komisyonlar", label: "Komiteler" },
  { href: "/program", label: "Program" },
  { href: "/ekip", label: "Ekibimiz" },
  { href: "/iletisim", label: "İletişim" },
  { href: "/basvuru", label: "Başvur" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminAllowed, setAdminAllowed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/panel-access", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return { allowed: false };
        return (await response.json()) as { allowed?: boolean };
      })
      .then((data) => setAdminAllowed(Boolean(data.allowed)))
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
      <Link className="wordmark" href="/" aria-label="ELİS ULUSAL FORUM ana sayfa">
        <Image
          className="brand-logo"
          src="/elis-calistay-logo.png"
          alt="ELİS ULUSAL FORUM"
          width={768}
          height={768}
          priority
        />
      </Link>
      <button
        className="menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="site-nav"
        aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
      </button>
      <nav
        className={menuOpen ? "site-nav is-open" : "site-nav"}
        id="site-nav"
        aria-label="Ana menü"
      >
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={pathname === link.href ? "page" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
          </Link>
        ))}
        {adminAllowed && (
          <Link
            className="nav-admin"
            href="/admin"
            onClick={() => setMenuOpen(false)}
          >
            Admin panel
          </Link>
        )}
        <Link
          className="nav-cta"
          href="/basvuru"
          onClick={() => setMenuOpen(false)}
        >
          Başvur <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link className="wordmark footer-wordmark" href="/" aria-label="ELİS ULUSAL FORUM ana sayfa">
        <Image
          className="brand-logo"
          src="/elis-calistay-logo.png"
          alt="ELİS ULUSAL FORUM"
          width={768}
          height={768}
        />
      </Link>
      <span className="footer-caption">AKADEMİK TARTIŞMA, ARAŞTIRMA VE DİPLOMASİ</span>
      <Link className="back-top" href="/">
        BAŞA DÖN ↑
      </Link>
      <span className="copyright">© 2027 ELİS ULUSAL FORUM</span>
      <nav aria-label="Yasal bilgilendirmeler" className="footer-legal-links">
        <Link href="/aydinlatma">Aydınlatma Metni</Link>
        <Link href="/gizlilik">Gizlilik</Link>
        <Link href="/cerezler">Çerezler</Link>
        <Link href="/kullanim-kosullari">Kullanım koşulları</Link>
        <Link href="/foto-video">Fotoğraf / video</Link>
        <Link href="/veli-izni">Veli izni</Link>
      </nav>
      <span className="footer-credit">
        Site tasarımı &amp; geliştirme:{" "}
        <a
          href="https://www.instagram.com/membeers/"
          target="_blank"
          rel="noreferrer"
        >
          Members Ekibi ↗
        </a>
      </span>
    </footer>
  );
}
