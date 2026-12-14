import { NextRequest, NextResponse } from "next/server";
import { getPanelAccess, jsonError } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);

  const { id } = await params;
  const sql = getSql();

  try {
    await sql`DELETE FROM feedback WHERE id = ${id}`;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting feedback:", error);
    return jsonError("Feedback silinemedi.", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);

  const { id } = await params;
  const body = await request.json();
  const { visible } = body;

  const sql = getSql();

  try {
    await sql`
      UPDATE feedback
      SET visible = ${visible}
      WHERE id = ${id}
    `;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating feedback:", error);
    return jsonError("Feedback güncellenemedi.", 500);
  }
}
