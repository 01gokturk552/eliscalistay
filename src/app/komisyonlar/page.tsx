import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { neon } from "@neondatabase/serverless";
import type { Commission } from "@/lib/content-types";
import { defaultCommissions } from "@/lib/commissions";

const hardcodedCommissions = defaultCommissions;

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
    return commissions as Commission[];
  } catch (error) {
    console.error("Error fetching commissions:", error);
    return hardcodedCommissions;
  }
}

export default async function KomisyonlarPage() {
  const commissions = await getCommissions();

  return (
    <>
      <SiteHeader />

      <main>
        <section className="section-wrap page-hero euro-arch-section">
          <div className="section-label">
            <span>KOMİTELER</span>
            <span>AKADEMİK KOMİTELER</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">AKADEMİK KOMİTELER</p>
              <h1>
                Her komite
                <br />
                <span>kendi alanında.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              ELİS ULUSAL FORUM'un akademik tartışma alanlarını temsil eden
              komitelerimiz ile tanışın.
            </p>
          </div>
          <div className="commission-grid">
            {commissions.map((commission) => (
              <Link
                key={commission.id}
                className="commission-card"
                href={`/komisyonlar/${commission.slug}`}
              >
                <span className="card-index">{String(commissions.indexOf(commission) + 1).padStart(2, "0")}</span>
                <h3>{commission.name}</h3>
                <p>{commission.description}</p>
                <span className="card-link">Detaylar <span aria-hidden="true">↗</span></span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
