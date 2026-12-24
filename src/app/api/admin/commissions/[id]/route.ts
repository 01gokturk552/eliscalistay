import { NextRequest, NextResponse } from "next/server";
import { getPanelAccess, jsonError } from "@/lib/admin-auth";
import { neon } from "@neondatabase/serverless";
import {
  formatCommissionPresidentNames,
  isValidImageUrlOrData,
  parseCommissionPresidents,
  type CommissionPresident,
} from "@/lib/commission-presidents";

function validatePresidentsInput(raw: unknown): CommissionPresident[] | null {
  if (!Array.isArray(raw) || raw.length > 3) return null;

  const result: CommissionPresident[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") return null;
    const obj = item as Record<string, unknown>;
    const firstName = typeof obj.firstName === "string" ? obj.firstName.trim() : "";
    const lastName = typeof obj.lastName === "string" ? obj.lastName.trim() : "";
    const role =
      typeof obj.role === "string" && obj.role.trim()
        ? obj.role.trim()
        : "Komisyon Başkanı";
    const imageUrl = typeof obj.imageUrl === "string" ? obj.imageUrl.trim() : "";

    if (!firstName || firstName.length > 60 || lastName.length > 60 || role.length > 80) {
      return null;
    }
    if (!isValidImageUrlOrData(imageUrl)) {
      return null;
    }
    result.push({ firstName, lastName, role, imageUrl });
  }
  return result;
}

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
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Geçersiz komisyon bilgisi." }, { status: 400 });
  }

  const { visible, name, description, presidentName, presidents, topics, sortOrder } = body;

  if (visible !== undefined && typeof visible !== "boolean") {
    return NextResponse.json({ error: "Görünürlük değeri geçersiz." }, { status: 400 });
  }
  if (name !== undefined && (typeof name !== "string" || !name.trim() || name.length > 100)) {
    return NextResponse.json({ error: "Komisyon adı geçersiz." }, { status: 400 });
  }
  if (description !== undefined && (typeof description !== "string" || !description.trim() || description.length > 500)) {
    return NextResponse.json({ error: "Komisyon açıklaması geçersiz." }, { status: 400 });
  }
  if (presidentName !== undefined && (typeof presidentName !== "string" || presidentName.length > 300)) {
    return NextResponse.json({ error: "Başkan adı geçersiz." }, { status: 400 });
  }

  let parsedPresidents: CommissionPresident[] | null = null;
  if (presidents !== undefined) {
    parsedPresidents = validatePresidentsInput(presidents);
    if (parsedPresidents === null) {
      return NextResponse.json(
        { error: "Komisyon başkanları geçersiz (en fazla 3 başkan eklenebilir)." },
        { status: 400 },
      );
    }
  }

  if (
    topics !== undefined &&
    (!Array.isArray(topics) ||
      topics.length > 30 ||
      topics.some((topic: unknown) => typeof topic !== "string" || topic.length > 120))
  ) {
    return NextResponse.json({ error: "Komisyon konuları geçersiz." }, { status: 400 });
  }
  if (sortOrder !== undefined && (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 100)) {
    return NextResponse.json({ error: "Sıralama değeri geçersiz." }, { status: 400 });
  }
  if (
    visible === undefined &&
    name === undefined &&
    description === undefined &&
    presidentName === undefined &&
    presidents === undefined &&
    topics === undefined &&
    sortOrder === undefined
  ) {
    return NextResponse.json({ error: "Kaydedilecek komisyon bilgisi yok." }, { status: 400 });
  }

  const syncedPresidentName =
    parsedPresidents !== null
      ? formatCommissionPresidentNames(parsedPresidents)
      : typeof presidentName === "string"
        ? presidentName.trim()
        : null;

  const sql = neon(process.env.DATABASE_URL!);

  try {
    await sql`ALTER TABLE commissions ADD COLUMN IF NOT EXISTS presidents JSONB NOT NULL DEFAULT '[]'::jsonb`;
    const result = await sql`
      UPDATE commissions
      SET visible = COALESCE(${visible ?? null}, visible),
          name = COALESCE(${typeof name === "string" ? name.trim() : null}, name),
          description = COALESCE(${typeof description === "string" ? description.trim() : null}, description),
          president_name = COALESCE(${syncedPresidentName}, president_name),
          presidents = COALESCE(${parsedPresidents !== null ? JSON.stringify(parsedPresidents) : null}::jsonb, presidents),
          topics = COALESCE(${Array.isArray(topics) ? JSON.stringify(topics) : null}::jsonb, topics),
          sort_order = COALESCE(${sortOrder ?? null}, sort_order),
          updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, slug, name, description, president_name as "presidentName", presidents, topics, sort_order as "sortOrder", visible, created_at as "createdAt", updated_at as "updatedAt"
    `;
    if (result.length === 0) {
      return NextResponse.json({ error: "Commission not found" }, { status: 404 });
    }
    return NextResponse.json({
      ...result[0],
      presidents: parseCommissionPresidents(result[0].presidents, String(result[0].presidentName ?? "")),
    });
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
