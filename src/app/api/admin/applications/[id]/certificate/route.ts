import { randomBytes } from "node:crypto";
import { getPanelAccess, isSameOrigin, jsonError } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (!isSameOrigin(request)) return jsonError("İstek kaynağı doğrulanamadı.", 403);
  if (!access.canManageContent) return jsonError("Sertifika düzenleme yetkiniz yok.", 403);
  const { id } = await context.params;
  try {
    const sql = getSql();
    const serial = `ELIS-2027-${randomBytes(6).toString("hex").toUpperCase()}`;
    const rows = await sql`UPDATE applications SET certificate_number = COALESCE(certificate_number, ${serial}), certificate_issued_at = COALESCE(certificate_issued_at, now()) WHERE id = ${id} AND status = 'accepted' AND checked_in_at IS NOT NULL RETURNING certificate_number`;
    if (!rows.length) return jsonError("Sertifika için katılımcının kabul edilmiş ve giriş yapmış olması gerekir.", 409);
    return Response.json({ certificateNumber: String(rows[0].certificate_number) });
  } catch (error) {
    console.error("Certificate issuance failed.", error);
    return jsonError("Sertifika oluşturulamadı.", 500);
  }
}
