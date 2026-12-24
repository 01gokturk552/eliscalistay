"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/hakkimizda", label: "Genel Bakış" },
  { href: "/hakkimizda/biz-kimiz", label: "Biz Kimiz?" },
  { href: "/hakkimizda/amacimiz", label: "Ne Amaçlıyoruz?" },
  { href: "/hakkimizda/vizyon-misyon", label: "Vizyon ve Misyon" },
];

export default function HakkimizdaTabs() {
  const pathname = usePathname() || "/hakkimizda";

  return (
    <nav className="tab-bar" aria-label="Hakkımızda alt sayfaları">
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`tab-link ${active ? "active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
