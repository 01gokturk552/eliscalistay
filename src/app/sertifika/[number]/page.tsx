import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PrintButton from "@/components/print-button";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getSql } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sertifika doğrulama | ELİS Çalıştay", robots: { index: false, follow: false } };
export default async function CertificatePage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  let rows;
  try {
    const sql = getSql();
    rows = await sql`SELECT full_name, certificate_number, certificate_issued_at FROM applications WHERE certificate_number = ${number} AND status = 'accepted' AND checked_in_at IS NOT NULL LIMIT 1`;
  } catch (error) {
    console.error("Certificate verification unavailable.", error);
    notFound();
  }
  if (!rows.length) notFound();
  const row = rows[0];
  return <><SiteHeader/><main className="section-wrap page-hero certificate-page"><div className="section-label"><span>ELİS “SORGULAMA” ÇALIŞTAYI 2027</span><span>KATILIM SERTİFİKASI</span></div><article className="certificate"><p>ELİS “SORGULAMA” ÇALIŞTAYI 2027</p><h1>Katılım Sertifikası</h1><p>Bu belge,</p><h2>{String(row.full_name)}</h2><p>adlı katılımcının ELİS Çalıştay 2027’ye katılımını doğrular.</p><p>23–25 Haziran 2027</p><small>Doğrulama numarası: {String(row.certificate_number)}</small><small>Düzenlenme tarihi: {new Date(String(row.certificate_issued_at)).toLocaleDateString("tr-TR")}</small></article><PrintButton/></main><SiteFooter/></>;
}
