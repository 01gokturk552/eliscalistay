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

  const { id } = await params;
  const body = await request.json();
  const { visible } = body;

  const sql = neon(process.env.DATABASE_URL!);

  try {
    if (visible !== undefined) {
      const result = await sql`
        UPDATE commissions
        SET visible = ${visible}, updated_at = NOW()
        WHERE id = ${id}
        RETURNING id, slug, name, description, president_name as "presidentName", topics, sort_order as "sortOrder", visible, created_at as "createdAt", updated_at as "updatedAt"
      `;

      if (result.length === 0) {
        return NextResponse.json({ error: "Commission not found" }, { status: 404 });
      }

      return NextResponse.json(result[0]);
    }

    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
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
