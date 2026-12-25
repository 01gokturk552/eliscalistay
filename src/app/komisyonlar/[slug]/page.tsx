import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { notFound } from "next/navigation";
import { neon } from "@neondatabase/serverless";
import type { Commission } from "@/lib/content-types";
import { defaultCommissions } from "@/lib/commissions";
import { getCommissionCover } from "@/lib/commission-covers";
import { getPresidentFullName, parseCommissionPresidents } from "@/lib/commission-presidents";

export const dynamic = "force-dynamic";

const fallbackBySlug: Record<string, Commission> = Object.fromEntries(
  defaultCommissions.map((c) => [c.slug, c]),
);

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.slice(0, 1).toLocaleUpperCase("tr-TR"))
    .join("");
}

async function getCommission(slug: string): Promise<Commission | null> {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    await sql`ALTER TABLE commissions ADD COLUMN IF NOT EXISTS presidents JSONB NOT NULL DEFAULT '[]'::jsonb`.catch(() => {});
    const result = await sql`
      SELECT
        id,
        slug,
        name,
        description,
        president_name as "presidentName",
        presidents,
        topics,
        sort_order as "sortOrder",
        visible,
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM commissions
      WHERE slug = ${slug} AND visible = true
    `;
    if (result.length > 0) {
      return {
        ...(result[0] as Commission),
        presidents: parseCommissionPresidents(
          result[0].presidents,
          String(result[0].presidentName ?? ""),
        ),
      };
    }
    return fallbackBySlug[slug] || null;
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
  const presidents = parseCommissionPresidents(
    commission.presidents,
    commission.presidentName,
  );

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
              {commission.sortOrder > 0 ? commission.sortOrder : ""}
            </span>
          </div>

          <section className="section-block">
            <span className="eyebrow eyebrow-accent">
              Komisyon Başkan{presidents.length > 1 ? "ları" : "ı"}
            </span>
            {presidents.length > 0 ? (
              <div className="commission-presidents-grid">
                {presidents.map((pres, idx) => {
                  const fullName = getPresidentFullName(pres);
                  return (
                    <article key={`${fullName}-${idx}`} className="commission-president-card">
                      <div className="org-photo">
                        {pres.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={pres.imageUrl} alt={fullName} />
                        ) : (
                          <span className="org-initials">{getInitials(fullName)}</span>
                        )}
                      </div>
                      <div className="commission-president-info">
                        <h3>{fullName}</h3>
                        <span>{pres.role || "Komisyon Başkanı"}</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p style={{ fontSize: 16, fontWeight: 500, color: "var(--muted)", margin: "6px 0 0" }}>
                Yakında açıklanacak
              </p>
            )}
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
