import { getPanelAccess, isSameOrigin, jsonError } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (!isSameOrigin(request)) return jsonError("İstek kaynağı doğrulanamadı.", 403);
  if (!access.canManageContent && !access.canReviewApplications) return jsonError("Giriş doğrulama yetkiniz yok.", 403);
  const { id } = await context.params;
  try {
    const sql = getSql();
    const app = await sql`SELECT status, department, payment_status FROM applications WHERE id = ${id} LIMIT 1`;
    if (!app.length) return jsonError("Başvuru bulunamadı.", 404);
    if (!access.canManageContent && access.department && app[0].department !== access.department) return jsonError("Bu başvuruya erişim izniniz yok.", 403);
    if (app[0].status !== "accepted") return jsonError("Yalnızca kabul edilmiş katılımcılar kaydedilebilir.", 409);
    if (app[0].department === "DELEGE" && !["paid", "not_required"].includes(String(app[0].payment_status))) return jsonError("Ödemesi doğrulanmamış katılımcı için giriş açılamaz.", 409);
    const rows = await sql`INSERT INTO application_checkins (application_id, checked_in_by) VALUES (${id}, ${access.email}) ON CONFLICT (application_id) DO NOTHING RETURNING checked_in_at`;
    if (!rows.length) return Response.json({ checkedIn: true, alreadyCheckedIn: true });
    await sql`UPDATE applications SET checked_in_at = ${rows[0].checked_in_at} WHERE id = ${id}`;
    return Response.json({ checkedIn: true, alreadyCheckedIn: false });
  } catch (error) {
    console.error("Check-in failed.", error);
    return jsonError("Giriş kaydedilemedi.", 500);
  }
}
