import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://eliscalistay.vercel.app";
  return ["", "/hakkimizda", "/komisyonlar", "/ekip", "/program", "/basvuru", "/katilim", "/sss", "/iletisim", "/aydinlatma", "/gizlilik", "/cerezler", "/kullanim-kosullari", "/foto-video", "/veli-izni"].map((path) => ({ url: `${base}${path}`, changeFrequency: "weekly", priority: path ? 0.7 : 1 }));
}
