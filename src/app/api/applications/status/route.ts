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
    const rows = await sql`SELECT full_name, department, status, created_at FROM applications WHERE tracking_token_hash = ${hash} LIMIT 1`;
    if (!rows.length) return Response.json({ error: "Başvuru bulunamadı. Takip kodunu kontrol edin." }, { status: 404 });
    const row = rows[0];
    return Response.json({ fullName: String(row.full_name), department: String(row.department), status: String(row.status), createdAt: new Date(String(row.created_at)).toISOString() });
  } catch (error) {
    console.error("Application status lookup failed.", error);
    return Response.json({ error: "Durum bilgisi şu anda alınamıyor." }, { status: 503 });
  }
}
