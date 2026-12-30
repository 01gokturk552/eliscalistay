import type { Metadata } from "next";
import type { ReactNode } from "react";
import Providers from "@/components/providers";
import GlobalBackground from "@/components/global-background";
import VennyAdPopup from "@/components/venny-ad-popup";
import "./globals.css";
import "./site.css";
import "./polish.css";
import "./org-chart.css";
import "./announcements.css";

export const metadata: Metadata = {
  title: { default: "Elis Sorgulama Çalıştayı 2027", template: "%s | Elis Sorgulama Çalıştayı 2027" },
  description:
    "Elis Sorgulama Çalıştayı 2027, gençleri akademik tartışma, araştırma, sorgulama ve fikir üretimi etrafında bir araya getiren çalıştaydır.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://eliscalistay.vercel.app"),
  openGraph: {
    title: "Elis Sorgulama Çalıştayı 2027",
    description: "Sorgulama - Akademik Tartışma, Araştırma ve Çalıştay Platformu",
    images: ["/elis-calistay-logo.png"],
    locale: "tr_TR",
    type: "website",
  },
  icons: { icon: "/elis-calistay-logo.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <Providers>
          <GlobalBackground />
          {children}
          <VennyAdPopup />
        </Providers>
      </body>
    </html>
  );
}
