import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { getPanelAccess } from "@/lib/admin-auth";

async function ensureTable() {
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS gossip_posts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      category text NOT NULL DEFAULT 'genel'
        CHECK (category IN ('itiraf', 'ani', 'dusunce', 'komik', 'genel')),
      content text NOT NULL,
      status text NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;
}

export async function GET() {
  const access = await getPanelAccess();
  if (!access.ok) {
    return NextResponse.json({ error: access.message }, { status: access.status });
  }
  if (!access.canManageContent) {
    return NextResponse.json({ error: "Bu alana erişim izniniz yok." }, { status: 403 });
  }

  try {
    await ensureTable();
    const sql = getSql();
    const rows = await sql`
      SELECT id, category, content, status, created_at
      FROM gossip_posts
      ORDER BY
        CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
        created_at DESC
      LIMIT 200
    `;
    return NextResponse.json({
      items: rows.map((row) => ({
        id: String(row.id),
        category: String(row.category),
        content: String(row.content),
        status: String(row.status),
        createdAt:
          row.created_at instanceof Date
            ? row.created_at.toISOString()
            : String(row.created_at),
      })),
    });
  } catch (error) {
    console.error("Failed to fetch admin gossip posts:", error);
    return NextResponse.json({ error: "Paylaşımlar yüklenemedi." }, { status: 500 });
  }
}
