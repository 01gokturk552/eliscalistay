import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { notFound } from "next/navigation";
import { neon } from "@neondatabase/serverless";
import type { Commission } from "@/lib/content-types";
import { defaultCommissions } from "@/lib/commissions";

const hardcodedCommissions: Record<string, Commission> = Object.fromEntries(defaultCommissions.map((commission) => [commission.slug, commission]));

async function getCommission(slug: string): Promise<Commission | null> {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const result = await sql`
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
      WHERE slug = ${slug} AND visible = true
    `;
    return result.length > 0 ? (result[0] as Commission) : null;
  } catch (error) {
    console.error("Error fetching commission:", error);
    return hardcodedCommissions[slug] || null;
  }
}

export default async function CommissionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const commission = await getCommission(slug);

  if (!commission) {
    notFound();
  }

  return (
    <>
      <SiteHeader />

      <main>
        <section className="section-wrap page-hero">
          <div className="section-label">
            <span>KOMİSYONLAR</span>
            <span>{commission.name.toUpperCase()}</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">KOMİSYON DETAYLARI</p>
              <h1>
                {commission.name}
              </h1>
            </div>
            <p className="page-heading-copy">
              {commission.description}
            </p>
          </div>
          <div className="commission-detail-panel">
            <section><h2>KOMİSYON BAŞKANI</h2><p className="commission-president">{commission.presidentName || "Yakında açıklanacak"}</p></section>
            <section><h2>ÇALIŞMA BAŞLIKLARI</h2>{commission.topics.length ? <ul className="commission-topic-list">{commission.topics.map((topic, index) => <li key={`${topic}-${index}`}><span>{String(index + 1).padStart(2, "0")}</span>{topic}</li>)}</ul> : <p className="page-heading-copy">Çalışma başlıkları yakında açıklanacak.</p>}</section>
          </div>
          <div className="page-controls">
            <Link className="button button-dark" href="/komisyonlar">
              Tüm Komisyonlar <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
