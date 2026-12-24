import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { neon } from "@neondatabase/serverless";
import type { Commission } from "@/lib/content-types";
import { defaultCommissions } from "@/lib/commissions";

export const metadata: Metadata = {
  title: "Komisyonlar",
  description: "ELİS ULUSAL FORUM 2027 akademik komisyonları ve çalışma başlıkları.",
};
export const dynamic = "force-dynamic";

async function getCommissions(): Promise<Commission[]> {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const commissions = await sql`
      SELECT
        id,
        slug,
        name,
        description,
        president_name as "presidentName",
        topics,
        sort_order as "sortOrder",
        visible,
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM commissions
      WHERE visible = true
      ORDER BY sort_order ASC
    `;
    return commissions.length ? (commissions as Commission[]) : defaultCommissions;
  } catch (error) {
    console.error("Error fetching commissions:", error);
    return defaultCommissions;
  }
}

export default async function KomisyonlarPage() {
  const commissions = await getCommissions();

  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container-narrow">
          <header className="page-header">
            <span className="eyebrow">Komisyonlar</span>
            <h1>{commissions.length} Akademik Komisyon</h1>
            <p className="page-lead">
              Her komisyonun çalışma başlıklarını, konusunu ve gündem maddelerini görmek için ilgili komisyona tıklayın.
            </p>
          </header>

          <div className="clean-list">
            {commissions.map((commission, index) => (
              <Link
                key={commission.slug}
                href={`/komisyonlar/${commission.slug}`}
                className="clean-row"
              >
                <div className="clean-row-meta">
                  <span className="row-index">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h2 className="clean-row-title">{commission.name}</h2>
                    <p className="clean-row-sub">{commission.description}</p>
                  </div>
                </div>
                <span className="clean-row-arrow" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
