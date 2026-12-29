import { z } from "zod";
import { getSql } from "@/lib/db";
import { createAuthSession, ensureAuthTables, hashPassword, logAuditEvent } from "@/lib/custom-auth";

const registerSchema = z.object({
  fullName: z.string().trim().min(3, "Ad soyad en az 3 karakter olmalıdır.").max(120),
  email: z.string().trim().email("Geçerli bir e-posta adresi giriniz.").toLowerCase(),
  password: z.string().min(8, "Şifre en az 8 karakter olmalıdır.").max(100),
  phone: z.string().trim().max(25).optional(),
  school: z.string().trim().max(150).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Bilgilerinizi kontrol edin." },
        { status: 400 },
      );
    }

    const sql = getSql();
    await ensureAuthTables();
    const existing = await sql`
      SELECT id FROM auth_users WHERE lower(email) = ${parsed.data.email} LIMIT 1
    `;
    if (existing.length > 0) {
      return Response.json(
        { error: "Bu e-posta adresiyle zaten bir hesap bulunmaktadır." },
        { status: 409 },
      );
    }

    const passwordHash = hashPassword(parsed.data.password);
    const inserted = await sql`
      INSERT INTO auth_users (email, password_hash, full_name, phone, school)
      VALUES (
        ${parsed.data.email},
        ${passwordHash},
        ${parsed.data.fullName},
        ${parsed.data.phone || ""},
        ${parsed.data.school || ""}
      )
      RETURNING id, email, full_name
    `;
    const user = inserted[0] as Record<string, unknown>;
    const userId = String(user.id);

    // Eğer sistemdeki ilk kullanıcıysa veya ADMIN_EMAILS listesindeyse Genel Koordinatör rolünü otomatik ata
    const ownerEmails = new Set(
      (process.env.ADMIN_EMAILS || "")
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean),
    );
    const userCountRows = await sql`SELECT count(*)::int AS cnt FROM auth_users`;
    const totalUsers = Number((userCountRows[0] as Record<string, unknown>)?.cnt || 0);
    const defaultRoleName =
      totalUsers === 1 || ownerEmails.has(parsed.data.email)
        ? "Genel Koordinatör"
        : "Katılımcı";

    const roleRows = await sql`
      SELECT id FROM custom_roles WHERE name = ${defaultRoleName} LIMIT 1
    `;
    if (roleRows[0]) {
      await sql`
        INSERT INTO user_roles (user_id, role_id, assigned_by)
        VALUES (${userId}, ${String((roleRows[0] as Record<string, unknown>).id)}, 'system')
        ON CONFLICT (user_id, role_id) DO NOTHING
      `;
    }

    await createAuthSession(userId, {
      userAgent: request.headers.get("user-agent"),
      ipAddress: request.headers.get("x-forwarded-for"),
    });

    await logAuditEvent({
      source: "auth",
      actorEmail: parsed.data.email,
      action: "USER_REGISTER",
      entity: "auth_users",
      details: { defaultRoleName },
    });

    return Response.json(
      {
        user: {
          id: userId,
          email: String(user.email),
          fullName: String(user.full_name),
          role: defaultRoleName,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Register error:", err);
    if (!process.env.DATABASE_URL) {
      return Response.json(
        { error: "Sunucuda DATABASE_URL tanımlı değil. Vercel Environment Variables ayarlayıp Redeploy edin." },
        { status: 500 },
      );
    }
    const rawMsg = err instanceof Error ? err.message : "";
    const detail = rawMsg.replace(/postgresql:\/\/\S+/gi, "[db-url]").slice(0, 180);
    return Response.json(
      {
        error: detail
          ? `Kayıt sırasında hata oluştu: ${detail}`
          : "Kayıt sırasında bir hata oluştu. Veritabanı bağlantısını ve migration durumunu kontrol edin.",
      },
      { status: 500 },
    );
  }
}
