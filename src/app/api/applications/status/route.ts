import { createHash } from "node:crypto";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { isSameOrigin } from "@/lib/admin-auth";
const tokenSchema = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/) });
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });
  const parsed = tokenSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Geçerli takip kodu girin." }, { status: 400 });
  try {
    const hash = createHash("sha256").update(parsed.data.token).digest("hex");
    const sql = getSql();
    const rows = await sql`SELECT id, full_name, department, status, payment_status, certificate_number, checked_in_at, created_at FROM applications WHERE tracking_token_hash = ${hash} LIMIT 1`;
    if (!rows.length) return Response.json({ error: "Başvuru bulunamadı. Takip kodunu kontrol edin." }, { status: 404 });
    const row = rows[0];
    const paid = row.payment_status === "paid" || row.payment_status === "not_required";
    const members = paid && row.department === "DELEGASYON" ? await sql`SELECT id, full_name AS "fullName", checked_in_at AS "checkedInAt" FROM delegation_members WHERE application_id = ${row.id} ORDER BY created_at, id` : [];
    return Response.json({ id: String(row.id), fullName: String(row.full_name), department: String(row.department), status: String(row.status), paymentStatus: String(row.payment_status ?? "unpaid"), checkedInAt: row.checked_in_at ? new Date(String(row.checked_in_at)).toISOString() : null, certificateNumber: row.certificate_number ? String(row.certificate_number) : null, createdAt: new Date(String(row.created_at)).toISOString(), qrEligible: row.status === "accepted" && paid, members: members.map(member => ({ id: String(member.id), fullName: String(member.fullName), checkedInAt: member.checkedInAt ? new Date(String(member.checkedInAt)).toISOString() : null })) });
  } catch (error) {
    console.error("Application status lookup failed.", error);
    return Response.json({ error: "Durum bilgisi şu anda alınamıyor." }, { status: 503 });
  }
}
