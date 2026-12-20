import { NextRequest, NextResponse } from "next/server";
import { getPanelAccess, jsonError } from "@/lib/admin-auth";
import { neon } from "@neondatabase/serverless";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const access = await getPanelAccess();
  if (!access.ok) {
    return jsonError(access.message, access.status);
  }
  if (!access.canManageContent) return jsonError("Komisyon yönetme yetkiniz yok.", 403);

  const { id } = await params;
  const body = await request.json();
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Geçersiz komisyon bilgisi." }, { status: 400 });
  const { visible, name, description, presidentName, topics, sortOrder } = body;
  if (visible !== undefined && typeof visible !== "boolean") return NextResponse.json({ error: "Görünürlük değeri geçersiz." }, { status: 400 });
  if (name !== undefined && (typeof name !== "string" || !name.trim() || name.length > 100)) return NextResponse.json({ error: "Komisyon adı geçersiz." }, { status: 400 });
  if (description !== undefined && (typeof description !== "string" || !description.trim() || description.length > 500)) return NextResponse.json({ error: "Komisyon açıklaması geçersiz." }, { status: 400 });
  if (presidentName !== undefined && (typeof presidentName !== "string" || presidentName.length > 100)) return NextResponse.json({ error: "Başkan adı geçersiz." }, { status: 400 });
  if (topics !== undefined && (!Array.isArray(topics) || topics.length > 30 || topics.some((topic: unknown) => typeof topic !== "string" || topic.length > 120))) return NextResponse.json({ error: "Komisyon konuları geçersiz." }, { status: 400 });
  if (sortOrder !== undefined && (!Number.isInteger(sortOrder) || sortOrder < 1 || sortOrder > 100)) return NextResponse.json({ error: "Sıralama değeri geçersiz." }, { status: 400 });
  if (visible === undefined && name === undefined && description === undefined && presidentName === undefined && topics === undefined && sortOrder === undefined) return NextResponse.json({ error: "Kaydedilecek komisyon bilgisi yok." }, { status: 400 });

  const sql = neon(process.env.DATABASE_URL!);

  try {
    const result = await sql`
      UPDATE commissions
      SET visible = COALESCE(${visible ?? null}, visible),
          name = COALESCE(${typeof name === "string" ? name.trim() : null}, name),
          description = COALESCE(${typeof description === "string" ? description.trim() : null}, description),
          president_name = COALESCE(${typeof presidentName === "string" ? presidentName.trim() : null}, president_name),
          topics = COALESCE(${Array.isArray(topics) ? JSON.stringify(topics) : null}::jsonb, topics),
          sort_order = COALESCE(${sortOrder ?? null}, sort_order),
          updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, slug, name, description, president_name as "presidentName", topics, sort_order as "sortOrder", visible, created_at as "createdAt", updated_at as "updatedAt"
    `;
    if (result.length === 0) return NextResponse.json({ error: "Commission not found" }, { status: 404 });
    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error updating commission:", error);
    return NextResponse.json({ error: "Failed to update commission" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const access = await getPanelAccess();
  if (!access.ok) {
    return jsonError(access.message, access.status);
  }
  if (!access.canManageContent) return jsonError("Komisyon yönetme yetkiniz yok.", 403);

  const { id } = await params;
  const sql = neon(process.env.DATABASE_URL!);

  try {
    const result = await sql`
      DELETE FROM commissions
      WHERE id = ${id}
      RETURNING id
    `;

    if (result.length === 0) {
      return NextResponse.json({ error: "Commission not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting commission:", error);
    return NextResponse.json({ error: "Failed to delete commission" }, { status: 500 });
  }
}
