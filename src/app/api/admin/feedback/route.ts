import { NextResponse } from "next/server";
import { getPanelAccess, jsonError } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";

export async function GET() {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);

  const sql = getSql();

  try {
    const result = await sql`
      SELECT
        id,
        name,
        email,
        feedback_type as "feedbackType",
        content,
        rating,
        visible,
        created_at as "createdAt"
      FROM feedback
      ORDER BY created_at DESC
    `;
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching feedback:", error);
    return jsonError("Feedback yüklenemedi.", 500);
  }
}
