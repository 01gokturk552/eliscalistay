import { z } from "zod";
import { getSql } from "@/lib/db";
import { getPanelAccess, jsonError } from "@/lib/admin-auth";
import { logAuditEvent } from "@/lib/custom-auth";

const assignSchema = z.object({
  userId: z.string().uuid("Geçersiz kullanıcı kimliği."),
  roleId: z.string().uuid("Geçersiz rol kimliği."),
});

export async function POST(request: Request) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (access.role !== "owner" && !access.permissions.includes("users.manage")) {
    return jsonError("Üyelere rol atama yalnızca Genel Koordinatör yetkisindedir.", 403);
  }

  const body = await request.json();
  const parsed = assignSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Geçersiz atama verisi.", 400);
  }

  const sql = getSql();
  await sql`
    INSERT INTO user_roles (user_id, role_id, assigned_by)
    VALUES (${parsed.data.userId}, ${parsed.data.roleId}, ${access.email})
    ON CONFLICT (user_id, role_id) DO NOTHING
  `;

  await logAuditEvent({
    source: "roles",
    actorEmail: access.email,
    action: "ROLE_ASSIGNED",
    entity: "user_roles",
    details: parsed.data,
  });

  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (access.role !== "owner" && !access.permissions.includes("users.manage")) {
    return jsonError("Rol kaldırma yalnızca Genel Koordinatör yetkisindedir.", 403);
  }

  const body = await request.json();
  const parsed = assignSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Geçersiz kaldırma verisi.", 400);
  }

  const sql = getSql();
  await sql`
    DELETE FROM user_roles
    WHERE user_id = ${parsed.data.userId} AND role_id = ${parsed.data.roleId}
  `;

  await logAuditEvent({
    source: "roles",
    actorEmail: access.email,
    action: "ROLE_REMOVED",
    entity: "user_roles",
    details: parsed.data,
  });

  return Response.json({ ok: true });
}
