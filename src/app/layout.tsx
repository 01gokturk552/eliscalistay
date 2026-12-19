import type { Metadata } from "next";
import type { ReactNode } from "react";
import Providers from "@/components/providers";
import "./globals.css";
import "./site.css";

export const metadata: Metadata = {
  title: { default: "ELİS Çalıştayı 2027 | Bir Fikir, Bin Değişim", template: "%s | ELİS Çalıştayı" },
  description: "Sorgulama temasıyla dijital çağda eleştirel düşünme, medya okuryazarlığı ve etik üzerine gençlik çalıştayı.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://eliscalistay.vercel.app"),
  openGraph: { title: "ELİS Çalıştayı 2027", description: "Bir Fikir, Bin Değişim", images: ["/elis-calistay-logo.png"], locale: "tr_TR", type: "website" },
  icons: { icon: "/elis-calistay-logo.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const clerkEnabled = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY,
  );

  return (
    <html lang="tr">
      <body>
        <Providers clerkEnabled={clerkEnabled}>{children}</Providers>
      </body>
    </html>
  );
}
