import { z } from "zod";
import { getSql } from "@/lib/db";
import { getPanelAccess, jsonError } from "@/lib/admin-auth";
import { logAuditEvent } from "@/lib/custom-auth";

const createRoleSchema = z.object({
  name: z.string().trim().min(2, "Rol adı en az 2 karakter olmalıdır.").max(60),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Geçerli bir HEX renk kodu giriniz.").default("#0ea5e9"),
  description: z.string().trim().max(300).default(""),
  position: z.coerce.number().int().min(1).max(100).default(20),
  permissions: z.array(z.string()).default([]),
});

export async function GET() {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (!access.canManageRoles && access.role !== "owner") {
    return jsonError("Rolleri görüntüleme yetkiniz yok.", 403);
  }

  try {
    const sql = getSql();
    const [rolesRows, usersRows, assignRows] = await Promise.all([
      sql`
        SELECT id, name, color, description, position, permissions, is_system
        FROM custom_roles
        ORDER BY position DESC, name ASC
      `,
      sql`
        SELECT id, email, full_name, is_active, created_at, last_login_at
        FROM auth_users
        ORDER BY created_at DESC
      `,
      sql`
        SELECT user_id, role_id, assigned_by, assigned_at
        FROM user_roles
      `,
    ]);

    const roles = (rolesRows as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      name: String(r.name),
      color: String(r.color || "#0ea5e9"),
      description: String(r.description || ""),
      position: Number(r.position || 0),
      permissions: Array.isArray(r.permissions) ? r.permissions.map(String) : [],
      isSystem: Boolean(r.is_system),
    }));

    const assignMap = new Map<string, string[]>();
    for (const row of assignRows as Record<string, unknown>[]) {
      const uid = String(row.user_id);
      const rid = String(row.role_id);
      const arr = assignMap.get(uid) || [];
      arr.push(rid);
      assignMap.set(uid, arr);
    }

    const users = (usersRows as Record<string, unknown>[]).map((u) => ({
      id: String(u.id),
      email: String(u.email),
      fullName: String(u.full_name),
      isActive: Boolean(u.is_active),
      lastLoginAt: u.last_login_at ? String(u.last_login_at) : null,
      roleIds: assignMap.get(String(u.id)) || [],
    }));

    return Response.json({ roles, users });
  } catch (err) {
    console.error("Roles GET error:", err);
    return jsonError("Roller yüklenemedi. Migration dosyasını çalıştırdığınızdan emin olun.", 500);
  }
}

export async function POST(request: Request) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (access.role !== "owner" && !access.permissions.includes("roles.manage")) {
    return jsonError("Rol oluşturma yalnızca Genel Koordinatör yetkisindedir.", 403);
  }

  try {
    const body = await request.json();
    const parsed = createRoleSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message || "Geçersiz rol bilgileri.", 400);
    }

    const sql = getSql();
    const inserted = await sql`
      INSERT INTO custom_roles (name, color, description, position, permissions, is_system)
      VALUES (
        ${parsed.data.name},
        ${parsed.data.color},
        ${parsed.data.description},
        ${parsed.data.position},
        ${JSON.stringify(parsed.data.permissions)}::jsonb,
        false
      )
      RETURNING id, name, color, description, position, permissions, is_system
    `;

    await logAuditEvent({
      source: "roles",
      actorEmail: access.email,
      action: "ROLE_CREATED",
      entity: "custom_roles",
      details: { name: parsed.data.name, color: parsed.data.color },
    });

    const r = inserted[0] as Record<string, unknown>;
    return Response.json(
      {
        role: {
          id: String(r.id),
          name: String(r.name),
          color: String(r.color),
          description: String(r.description || ""),
          position: Number(r.position || 0),
          permissions: Array.isArray(r.permissions) ? r.permissions.map(String) : [],
          isSystem: Boolean(r.is_system),
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Role POST error:", err);
    return jsonError("Rol oluşturulamadı (aynı isimde rol olabilir).", 400);
  }
}
