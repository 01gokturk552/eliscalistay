import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://eliscalistay.vercel.app";
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/kapi", "/akademi"] }, sitemap: `${base}/sitemap.xml` };
}
