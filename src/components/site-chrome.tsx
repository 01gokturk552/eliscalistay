"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { usePublicSiteData } from "@/components/use-public-site";

type NavItem = {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
};

const icons = {
  home: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20h14V9.5" />
    </svg>
  ),
  about: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  ),
  program: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  ),
  commissions: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  team: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5" />
      <circle cx="17.5" cy="9.5" r="2.5" />
      <path d="M17 14.5c2.6 0 4.5 1.7 4.5 4.2" />
    </svg>
  ),
  contact: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  ),
  feedback: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l2.9 5.9 6.6 1-4.8 4.6 1.2 6.5L12 17l-5.9 3 1.2-6.5L2.5 8.9l6.6-1L12 2z" />
    </svg>
  ),
  gossip: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  faq: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.2a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2 1-1.2 1.9" />
      <path d="M12 17h.01" />
    </svg>
  ),
  apply: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M9 15l2 2 4-4" />
    </svg>
  ),
  admin: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z" />
    </svg>
  ),
  menu: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  ),
  close: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" width="15" height="15">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
    </svg>
  ),
};

const primaryNav: NavItem[] = [
  { href: "/", label: "Ana Sayfa", shortLabel: "Ana", icon: icons.home },
  { href: "/hakkimizda", label: "Hakkımızda", shortLabel: "Hakkında", icon: icons.about },
  {
    href: "/duyurular",
    label: "Duyurular",
    shortLabel: "Duyuru",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
  },
  { href: "/program", label: "Program", shortLabel: "Program", icon: icons.program },
  { href: "/komisyonlar", label: "Komisyonlar", shortLabel: "Komite", icon: icons.commissions },
  { href: "/ekip", label: "Ekibimiz", shortLabel: "Ekip", icon: icons.team },
  {
    href: "/sponsorlar",
    label: "Sponsorlar",
    shortLabel: "Sponsor",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  { href: "/iletisim", label: "İletişim", shortLabel: "İletişim", icon: icons.contact },
  { href: "/feedback", label: "Feedback", shortLabel: "Puanla", icon: icons.feedback },
  { href: "/anagossip", label: "AnaGossipKutusu", shortLabel: "Gossip", icon: icons.gossip },
  { href: "/sss", label: "SSS", shortLabel: "SSS", icon: icons.faq },
];

const mobileQuickNav: NavItem[] = [
  primaryNav[0],
  primaryNav[2],
  primaryNav[3],
  primaryNav[7],
];

function isActiveRoute(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [adminAllowed, setAdminAllowed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/panel-access", { signal: controller.signal, cache: "no-store" })
      .then(async (res) => (res.ok ? ((await res.json()) as { allowed?: boolean }) : { allowed: false }))
      .then((data) => setAdminAllowed(Boolean(data.allowed)))
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Desktop: Fixed Right Vertical Navigation */}
      <aside className="side-nav" aria-label="Ana navigasyon">
        <Link href="/" className="side-nav-brand" title="ELİS ULUSAL FORUM">
          <Image src="/elis-ulusal-forum-logo.png" alt="ELİS ULUSAL FORUM" width={36} height={36} priority />
        </Link>

        <nav className="side-nav-links">
          {primaryNav.map((item) => {
            const active = isActiveRoute(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`side-nav-item ${active ? "active" : ""}`}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
              >
                {active && <span className="side-nav-active-bar" aria-hidden="true" />}
                {item.icon}
                <span className="side-nav-tooltip">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="side-nav-footer">
          <div className="side-nav-divider" />
          <Link
            href="/basvuru"
            className={`side-nav-cta ${isActiveRoute(pathname, "/basvuru") ? "active" : ""}`}
            aria-label="Başvurular"
          >
            {isActiveRoute(pathname, "/basvuru") && (
              <span className="side-nav-active-bar" aria-hidden="true" />
            )}
            {icons.apply}
            <span className="side-nav-tooltip">Başvurular</span>
          </Link>
          {adminAllowed && (
            <Link
              href="/admin"
              className={`side-nav-item ${isActiveRoute(pathname, "/admin") ? "active" : ""}`}
              aria-label="Yönetim Paneli"
            >
              {isActiveRoute(pathname, "/admin") && (
                <span className="side-nav-active-bar" aria-hidden="true" />
              )}
              {icons.admin}
              <span className="side-nav-tooltip">Admin Panel</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile: Compact Top Brand Strip */}
      <div className="mobile-top-bar">
        <Link href="/" className="mobile-brand">
          <Image src="/elis-ulusal-forum-logo.png" alt="ELİS ULUSAL FORUM" width={28} height={28} priority />
          <span>ELİS ULUSAL FORUM</span>
        </Link>
        <Link href="/basvuru" className="mobile-top-cta">
          Başvur
        </Link>
      </div>

      {/* Mobile: Fixed Bottom App Bar */}
      <nav className="bottom-nav" aria-label="Mobil navigasyon">
        <div className="bottom-nav-inner">
          {mobileQuickNav.map((item) => {
            const active = isActiveRoute(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`bottom-nav-item ${active ? "active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {active && <span className="bottom-nav-dot" aria-hidden="true" />}
                {item.icon}
                <span>{item.shortLabel}</span>
              </Link>
            );
          })}
          <button
            type="button"
            className={`bottom-nav-item ${drawerOpen ? "active" : ""}`}
            onClick={() => setDrawerOpen((v) => !v)}
            aria-expanded={drawerOpen}
            aria-label="Tüm sayfalar"
          >
            {icons.menu}
            <span>Menü</span>
          </button>
        </div>
      </nav>

      {/* Mobile: All Pages Sheet */}
      {drawerOpen && (
        <div className="mobile-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <div className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <span>Sayfalar</span>
              <button
                type="button"
                className="mobile-drawer-close"
                onClick={() => setDrawerOpen(false)}
                aria-label="Menüyü kapat"
              >
                {icons.close}
              </button>
            </div>
            <div className="mobile-drawer-grid">
              {primaryNav.map((item) => {
                const active = isActiveRoute(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`mobile-drawer-link ${active ? "active" : ""}`}
                    onClick={() => setDrawerOpen(false)}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <Link
                href="/basvuru"
                className={`mobile-drawer-link ${isActiveRoute(pathname, "/basvuru") ? "active" : ""}`}
                onClick={() => setDrawerOpen(false)}
              >
                {icons.apply}
                <span>Başvurular</span>
              </Link>
              {adminAllowed && (
                <Link
                  href="/admin"
                  className={`mobile-drawer-link ${isActiveRoute(pathname, "/admin") ? "active" : ""}`}
                  onClick={() => setDrawerOpen(false)}
                >
                  {icons.admin}
                  <span>Admin Panel</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function SiteFooter() {
  const { site } = usePublicSiteData();
  const instagramUrl = site.settings.instagramUrl || "https://www.instagram.com/eliscalistay/";
  const contactEmail = "info@elisulusalforum.com.tr";

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-brand-row">
            <Image src="/elis-ulusal-forum-logo.png" alt="ELİS ULUSAL FORUM" width={26} height={26} />
            <span>ELİS ULUSAL FORUM</span>
          </div>
          <p>Gençleri akademik tartışma, araştırma ve diplomasi etrafında bir araya getiren ulusal forum.</p>
          <div className="footer-contact-meta">
            <span>{site.settings.eventDate || "23–25 Haziran 2027"}</span>
            <span>{site.settings.venue || "İstanbul, Türkiye"}</span>
          </div>
          <div className="footer-social">
            <a href={instagramUrl} target="_blank" rel="noreferrer" className="footer-social-link">
              {icons.instagram}
              <span>@eliscalistay</span>
            </a>
            <a href={`mailto:${contactEmail}`} className="footer-social-link">
              <span>{contactEmail}</span>
            </a>
          </div>
        </div>

        <div className="footer-cols">
          <div className="footer-col">
            <span className="footer-col-title">Forum</span>
            <Link href="/hakkimizda">Hakkımızda</Link>
            <Link href="/program">Program</Link>
            <Link href="/komisyonlar">Komisyonlar</Link>
            <Link href="/ekip">Ekibimiz</Link>
          </div>
          <div className="footer-col">
            <span className="footer-col-title">Katılım</span>
            <Link href="/basvuru/delege">Delege Başvurusu</Link>
            <Link href="/basvuru/ekip">Ekip Başvurusu</Link>
            <Link href="/feedback">Feedback</Link>
            <Link href="/anagossip">AnaGossipKutusu</Link>
          </div>
          <div className="footer-col">
            <span className="footer-col-title">Bilgi</span>
            <Link href="/sss">SSS</Link>
            <Link href="/iletisim">İletişim</Link>
            <Link href="/aydinlatma">Aydınlatma Metni</Link>
            <Link href="/gizlilik">Gizlilik</Link>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2027 ELİS ULUSAL FORUM · Europe</span>
        <span>İstanbul, Türkiye</span>
      </div>
    </footer>
  );
}
