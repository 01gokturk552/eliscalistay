import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { notFound } from "next/navigation";
import { neon } from "@neondatabase/serverless";
import type { Commission } from "@/lib/content-types";
import { defaultCommissions } from "@/lib/commissions";
import { getCommissionCover } from "@/lib/commission-covers";

export const dynamic = "force-dynamic";

const fallbackBySlug: Record<string, Commission> = Object.fromEntries(
  defaultCommissions.map((c) => [c.slug, c]),
);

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
    return result.length > 0 ? (result[0] as Commission) : fallbackBySlug[slug] || null;
  } catch (error) {
    console.error("Error fetching commission:", error);
    return fallbackBySlug[slug] || null;
  }
}

export default async function CommissionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const commission = await getCommission(slug);

  if (!commission) {
    notFound();
  }

  const cover = getCommissionCover(commission.slug);

  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container-narrow">
          <div style={{ marginBottom: 20 }}>
            <Link href="/komisyonlar" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
              ← Tüm Komisyonlar
            </Link>
          </div>

          <div
            className="commission-detail-cover"
            style={{ backgroundColor: cover.tone }}
          >
            <span
              className="commission-cover-bar"
              style={{ backgroundColor: cover.accent }}
            />
            <div className="commission-detail-cover-inner">
              <span className="commission-cover-kicker">{cover.kicker}</span>
              <h1>{commission.name}</h1>
              <p>{commission.description}</p>
            </div>
            <span className="commission-detail-roman" aria-hidden="true">
              {cover.roman}
            </span>
          </div>

          <section className="section-block">
            <span className="eyebrow eyebrow-bronze">Komisyon Başkanı</span>
            <p style={{ fontSize: 18, fontWeight: 600, color: "var(--ink)", margin: 0 }}>
              {commission.presidentName || "Yakında açıklanacak"}
            </p>
          </section>

          <section className="section-block">
            <span className="eyebrow">Tartışılacak Gündem & Çalışma Başlıkları</span>
            {commission.topics && commission.topics.length > 0 ? (
              <div className="clean-list" style={{ marginTop: 12 }}>
                {commission.topics.map((topic, index) => (
                  <div key={`${topic}-${index}`} className="clean-row">
                    <div className="clean-row-meta">
                      <span className="row-index">{String(index + 1).padStart(2, "0")}</span>
                      <span style={{ fontSize: 15, fontWeight: 500, color: "var(--ink)" }}>{topic}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ marginTop: 8 }}>Çalışma başlıkları yakında açıklanacak.</p>
            )}
          </section>

          <section className="section-block" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link href="/basvuru/delege" className="btn btn-primary btn-arrow">
              <span>Delege Başvurusu Yap</span>
              <span className="btn-arrow-icon" aria-hidden="true">→</span>
            </Link>
            <Link href="/komisyonlar" className="btn btn-secondary">Komisyonlara Dön</Link>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
