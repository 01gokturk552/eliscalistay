import { z } from "zod";
import { getSql } from "@/lib/db";
import { createAuthSession, ensureAuthTables, logAuditEvent, verifyPassword } from "@/lib/custom-auth";

const loginSchema = z.object({
  email: z.string().trim().email("Geçerli bir e-posta adresi giriniz.").toLowerCase(),
  password: z.string().min(1, "Şifre gereklidir."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Bilgilerinizi kontrol edin." },
        { status: 400 },
      );
    }

    const sql = getSql();
    await ensureAuthTables();
    const rows = await sql`
      SELECT id, email, password_hash, full_name, is_active
      FROM auth_users
      WHERE lower(email) = ${parsed.data.email}
      LIMIT 1
    `;
    const user = rows[0] as Record<string, unknown> | undefined;

    if (!user || !user.is_active) {
      return Response.json(
        { error: "E-posta adresi veya şifre hatalı." },
        { status: 401 },
      );
    }

    if (!verifyPassword(parsed.data.password, String(user.password_hash))) {
      return Response.json(
        { error: "E-posta adresi veya şifre hatalı." },
        { status: 401 },
      );
    }

    const userId = String(user.id);
    await sql`UPDATE auth_users SET last_login_at = now() WHERE id = ${userId}`;

    await createAuthSession(userId, {
      userAgent: request.headers.get("user-agent"),
      ipAddress: request.headers.get("x-forwarded-for"),
    });

    const roleRows = await sql`
      SELECT r.name, r.permissions
      FROM user_roles ur
      JOIN custom_roles r ON r.id = ur.role_id
      WHERE ur.user_id = ${userId}
    `;
    const canAccessAdmin = (roleRows as Record<string, unknown>[]).some((r) => {
      const perms = Array.isArray(r.permissions) ? r.permissions.map(String) : [];
      return r.name === "Genel Koordinatör" || perms.includes("admin.access");
    });

    await logAuditEvent({
      source: "auth",
      actorEmail: String(user.email),
      action: "USER_LOGIN",
      entity: "auth_users",
      details: { canAccessAdmin },
    });

    return Response.json({
      user: {
        id: userId,
        email: String(user.email),
        fullName: String(user.full_name),
        canAccessAdmin,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return Response.json(
      { error: "Giriş işlemi sırasında bir hata oluştu." },
      { status: 500 },
    );
  }
}
