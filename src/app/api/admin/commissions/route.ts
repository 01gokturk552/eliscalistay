import { NextRequest, NextResponse } from "next/server";
import { getPanelAccess, jsonError } from "@/lib/admin-auth";
import { neon } from "@neondatabase/serverless";
import {
  formatCommissionPresidentNames,
  isValidImageUrlOrData,
  parseCommissionPresidents,
  type CommissionPresident,
} from "@/lib/commission-presidents";
import { ensureCurrentCommissions } from "@/lib/commissions";

function validatePresidentsInput(raw: unknown): CommissionPresident[] | null {
  if (raw === undefined) return [];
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

export async function GET() {
  const access = await getPanelAccess();
  if (!access.ok) {
    return jsonError(access.message, access.status);
  }

  const sql = neon(process.env.DATABASE_URL!);

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS commissions (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        slug text NOT NULL UNIQUE,
        name text NOT NULL,
        description text NOT NULL DEFAULT '',
        president_name text NOT NULL DEFAULT '',
        presidents jsonb NOT NULL DEFAULT '[]'::jsonb,
        topics jsonb NOT NULL DEFAULT '[]'::jsonb,
        sort_order integer NOT NULL DEFAULT 0,
        visible boolean NOT NULL DEFAULT true,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `;
    await sql`ALTER TABLE commissions ADD COLUMN IF NOT EXISTS presidents JSONB NOT NULL DEFAULT '[]'::jsonb`;
    await ensureCurrentCommissions(sql);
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
      ORDER BY sort_order ASC
    `;

    return NextResponse.json(
      commissions.map((c) => ({
        ...c,
        presidents: parseCommissionPresidents(c.presidents, String(c.presidentName ?? "")),
      })),
    );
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
  const { slug, name, description, presidentName, presidents, topics, sortOrder, visible } = body;

  const parsedPresidents =
    presidents !== undefined
      ? validatePresidentsInput(presidents)
      : parseCommissionPresidents([], typeof presidentName === "string" ? presidentName : "");

  if (parsedPresidents === null) {
    return NextResponse.json(
      { error: "Komisyon başkanları geçersiz (en fazla 3 başkan eklenebilir)." },
      { status: 400 },
    );
  }

  if (
    typeof slug !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 100 ||
    typeof description !== "string" ||
    !description.trim() ||
    description.length > 500 ||
    (presidentName !== undefined && (typeof presidentName !== "string" || presidentName.length > 300)) ||
    (topics !== undefined &&
      (!Array.isArray(topics) ||
        topics.length > 30 ||
        topics.some((topic: unknown) => typeof topic !== "string" || topic.length > 120))) ||
    (sortOrder !== undefined && (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 100)) ||
    (visible !== undefined && typeof visible !== "boolean")
  ) {
    return NextResponse.json({ error: "Komisyon bilgilerini kontrol edin." }, { status: 400 });
  }

  const syncedPresidentName =
    parsedPresidents.length > 0
      ? formatCommissionPresidentNames(parsedPresidents)
      : typeof presidentName === "string"
        ? presidentName.trim()
        : "";

  const sql = neon(process.env.DATABASE_URL!);

  try {
    await sql`ALTER TABLE commissions ADD COLUMN IF NOT EXISTS presidents JSONB NOT NULL DEFAULT '[]'::jsonb`;
    const result = await sql`
      INSERT INTO commissions (slug, name, description, president_name, presidents, topics, sort_order, visible)
      VALUES (${slug}, ${name.trim()}, ${description.trim()}, ${syncedPresidentName}, ${JSON.stringify(parsedPresidents)}::jsonb, ${JSON.stringify(topics || [])}, ${sortOrder ?? 1}, ${visible !== false})
      RETURNING id, slug, name, description, president_name as "presidentName", presidents, topics, sort_order as "sortOrder", visible, created_at as "createdAt", updated_at as "updatedAt"
    `;

    return NextResponse.json({
      ...result[0],
      presidents: parseCommissionPresidents(result[0].presidents, String(result[0].presidentName ?? "")),
    });
  } catch (error) {
    console.error("Error creating commission:", error);
    return NextResponse.json({ error: "Failed to create commission" }, { status: 500 });
  }
}
