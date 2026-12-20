import { NextRequest, NextResponse } from "next/server";
import { getPanelAccess, jsonError } from "@/lib/admin-auth";
import { neon } from "@neondatabase/serverless";

export async function GET() {
  const access = await getPanelAccess();
  if (!access.ok) {
    return jsonError(access.message, access.status);
  }

  const sql = neon(process.env.DATABASE_URL!);

  try {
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
      ORDER BY sort_order ASC
    `;

    return NextResponse.json(commissions);
  } catch (error) {
    console.error("Error fetching commissions:", error);
    return NextResponse.json({ error: "Failed to fetch commissions" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const access = await getPanelAccess();
  if (!access.ok) {
    return jsonError(access.message, access.status);
  }
  if (!access.canManageContent) return jsonError("Komisyon yönetme yetkiniz yok.", 403);

  const body = await request.json();
  const { slug, name, description, presidentName, topics, sortOrder, visible } = body;

  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || typeof name !== "string" || !name.trim() || name.length > 100 || typeof description !== "string" || !description.trim() || description.length > 500 || (presidentName !== undefined && (typeof presidentName !== "string" || presidentName.length > 100)) || (topics !== undefined && (!Array.isArray(topics) || topics.length > 30 || topics.some((topic: unknown) => typeof topic !== "string" || topic.length > 120))) || (sortOrder !== undefined && (!Number.isInteger(sortOrder) || sortOrder < 1 || sortOrder > 100)) || (visible !== undefined && typeof visible !== "boolean")) {
    return NextResponse.json({ error: "Komisyon bilgilerini kontrol edin." }, { status: 400 });
  }

  const sql = neon(process.env.DATABASE_URL!);

  try {
    const result = await sql`
      INSERT INTO commissions (slug, name, description, president_name, topics, sort_order, visible)
      VALUES (${slug}, ${name.trim()}, ${description.trim()}, ${presidentName || ''}, ${JSON.stringify(topics || [])}, ${sortOrder ?? 1}, ${visible !== false})
      RETURNING id, slug, name, description, president_name as "presidentName", topics, sort_order as "sortOrder", visible, created_at as "createdAt", updated_at as "updatedAt"
    `;

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error creating commission:", error);
    return NextResponse.json({ error: "Failed to create commission" }, { status: 500 });
  }
}
