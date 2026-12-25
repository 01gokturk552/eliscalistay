import type { Metadata } from "next";
import type { ReactNode } from "react";
import Providers from "@/components/providers";
import GlobalBackground from "@/components/global-background";
import "./globals.css";
import "./site.css";
import "./polish.css";
import "./org-chart.css";
import "./announcements.css";

export const metadata: Metadata = {
  title: { default: "ELİS ULUSAL FORUM 2027 | Europe", template: "%s | ELİS ULUSAL FORUM" },
  description: "ELİS ULUSAL FORUM, gençleri akademik tartışma, araştırma, diplomasi, müzakere ve fikir üretimi etrafında bir araya getiren ulusal bir forumdur. 2027 teması: Europe.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://eliscalistay.vercel.app"),
  openGraph: { title: "ELİS ULUSAL FORUM 2027", description: "Europe - Akademik Tartışma, Araştırma ve Diplomasi Forumu", images: ["/elis-ulusal-forum-logo.png"], locale: "tr_TR", type: "website" },
  icons: { icon: "/elis-ulusal-forum-logo.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const clerkEnabled = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY,
  );

  return (
    <html lang="tr">
      <body>
        <Providers clerkEnabled={clerkEnabled}>
          <GlobalBackground />
          {children}
        </Providers>
      </body>
    </html>
  );
}
