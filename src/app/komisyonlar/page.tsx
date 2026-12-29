import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { neon } from "@neondatabase/serverless";
import type { Commission } from "@/lib/content-types";
import { defaultCommissions } from "@/lib/commissions";
import { getCommissionCover } from "@/lib/commission-covers";
import { getPresidentFullName, parseCommissionPresidents } from "@/lib/commission-presidents";

export const metadata: Metadata = {
  title: "Komisyonlar",
  description: "ELİS “SORGULAMA” ÇALIŞTAYI 2027 akademik komisyonları ve çalışma başlıkları.",
};
export const dynamic = "force-dynamic";

async function getCommissions(): Promise<Commission[]> {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    await sql`ALTER TABLE commissions ADD COLUMN IF NOT EXISTS presidents JSONB NOT NULL DEFAULT '[]'::jsonb`.catch(() => {});
    const commissions = await sql`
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
      WHERE visible = true
      ORDER BY sort_order ASC
    `;
    return commissions.length
      ? commissions.map((c) => ({
          ...(c as Commission),
          presidents: parseCommissionPresidents(c.presidents, String(c.presidentName ?? "")),
        }))
      : defaultCommissions;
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
        <div className="app-container">
          <header className="page-header">
            <span className="eyebrow eyebrow-accent">Komisyonlar</span>
            <h1>{commissions.length} Akademik Komisyon</h1>
            <p className="page-lead">
              Her komisyonun çalışma başlıklarını, konusunu ve gündem maddelerini görmek için ilgili kapağa tıklayın.
            </p>
          </header>

          <div className="commission-cover-grid">
            {commissions.map((commission, index) => {
              const cover = getCommissionCover(commission.slug);
              const numberLabel = `${index + 1}. Komisyon`;
              const isCenteredLast =
                commissions.length > 1 &&
                commissions.length % 3 === 1 &&
                index === commissions.length - 1;
              const presidents = parseCommissionPresidents(
                commission.presidents,
                commission.presidentName,
              );
              return (
                <Link
                  key={commission.slug}
                  href={`/komisyonlar/${commission.slug}`}
                  className={`commission-cover${isCenteredLast ? " commission-cover-centered" : ""}`}
                >
                  <div
                    className="commission-cover-art"
                    style={{
                      backgroundColor: cover.tone,
                      borderBottomColor: "var(--border)",
                    }}
                  >
                    <span
                      className="commission-cover-bar"
                      style={{ backgroundColor: cover.accent }}
                    />
                    <span className="commission-cover-roman">{index + 1}</span>
                    <span className="commission-cover-kicker">{cover.kicker}</span>
                  </div>
                  <div className="commission-cover-body">
                    <div className="commission-cover-meta">
                      <span className="row-index">{numberLabel}</span>
                      {commission.topics?.length ? (
                        <span className="commission-cover-count">
                          {commission.topics.length} başlık
                        </span>
                      ) : null}
                    </div>
                    <h2>{commission.name}</h2>
                    <p>{commission.description}</p>
                    {presidents.length > 0 && (
                      <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
                        Başkan{presidents.length > 1 ? "lar" : ""}:{" "}
                        {presidents.map(getPresidentFullName).filter(Boolean).join(", ")}
                      </p>
                    )}
                    <span className="quick-link-arrow">Komisyonu İncele →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
