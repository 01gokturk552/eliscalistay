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

  const body = await request.json();
  const { slug, name, description, presidentName, topics, sortOrder, visible } = body;

  if (!slug || !name || !description) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const sql = neon(process.env.DATABASE_URL!);

  try {
    const result = await sql`
      INSERT INTO commissions (slug, name, description, president_name, topics, sort_order, visible)
      VALUES (${slug}, ${name}, ${description}, ${presidentName || ''}, ${JSON.stringify(topics || [])}, ${sortOrder || 0}, ${visible !== false})
      RETURNING id, slug, name, description, president_name as "presidentName", topics, sort_order as "sortOrder", visible, created_at as "createdAt", updated_at as "updatedAt"
    `;

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error creating commission:", error);
    return NextResponse.json({ error: "Failed to create commission" }, { status: 500 });
  }
}
