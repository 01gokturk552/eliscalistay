import { Suspense } from "react";
import type { Metadata } from "next";
import { getPublicSiteData } from "@/lib/site-data";
import DuyurularPageClient from "@/components/duyurular-page";

export const metadata: Metadata = {
  title: "Duyurular",
  description: "ELİS ULUSAL FORUM genel, delege, delegasyon, ekip, akademik kadro, komisyon ve departman duyuruları.",
};

export const dynamic = "force-dynamic";

export default async function DuyurularPage() {
  const site = await getPublicSiteData();
  return (
    <Suspense fallback={null}>
      <DuyurularPageClient announcements={site.announcements} />
    </Suspense>
  );
}
