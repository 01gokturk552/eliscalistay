import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { isSameOrigin } from "@/lib/admin-auth";
import { moderateGossipContent } from "@/lib/gossip-moderation";

const postSchema = z.object({
  category: z.enum(["itiraf", "ani", "dusunce", "komik", "genel"]).default("genel"),
  content: z.string().trim().min(10).max(600),
  website: z.string().max(0).optional(),
});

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
  try {
    await ensureTable();
    const sql = getSql();
    const rows = await sql`
      SELECT id, category, content, created_at
      FROM gossip_posts
      WHERE status = 'approved'
      ORDER BY created_at DESC
      LIMIT 100
    `;
    return NextResponse.json({
      items: rows.map((row) => ({
        id: String(row.id),
        category: String(row.category),
        content: String(row.content),
        createdAt:
          row.created_at instanceof Date
            ? row.created_at.toISOString()
            : String(row.created_at),
      })),
    });
  } catch (error) {
    console.error("Failed to fetch gossip posts:", error);
    return NextResponse.json({ items: [] });
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });
  }
  const body: unknown = await request.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Lütfen 10–600 karakter arasında geçerli bir mesaj yazın." },
      { status: 400 },
    );
  }
  if (parsed.data.website) {
    return NextResponse.json({ success: true });
  }

  const check = moderateGossipContent(parsed.data.content);
  if (!check.ok) {
    return NextResponse.json({ error: check.reason }, { status: 400 });
  }

  try {
    await ensureTable();
    const sql = getSql();
    await sql`
      INSERT INTO gossip_posts (category, content, status)
      VALUES (${parsed.data.category}, ${parsed.data.content}, 'pending')
    `;
    return NextResponse.json({ success: true, status: "pending" });
  } catch (error) {
    console.error("Failed to save gossip post:", error);
    return NextResponse.json({ error: "Paylaşım kaydedilemedi." }, { status: 500 });
  }
}
