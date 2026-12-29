import { z } from "zod";
import { getSql } from "@/lib/db";
import { getPanelAccess, jsonError } from "@/lib/admin-auth";
import { logAuditEvent } from "@/lib/custom-auth";

const updateRoleSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  description: z.string().trim().max(300).optional(),
  position: z.coerce.number().int().min(1).max(100).optional(),
  permissions: z.array(z.string()).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (access.role !== "owner" && !access.permissions.includes("roles.manage")) {
    return jsonError("Rol düzenleme yalnızca Genel Koordinatör yetkisindedir.", 403);
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateRoleSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Geçersiz rol güncelleme verisi.", 400);
  }

  try {
    const sql = getSql();
    const existingRows = await sql`
      SELECT id, name, color, description, position, permissions, is_system
      FROM custom_roles
      WHERE id = ${id}
      LIMIT 1
    `;
    const ex = existingRows[0] as Record<string, unknown> | undefined;
    if (!ex) return jsonError("Rol bulunamadı.", 404);

    const updated = await sql`
      UPDATE custom_roles
      SET
        name = ${parsed.data.name ?? String(ex.name)},
        color = ${parsed.data.color ?? String(ex.color)},
        description = ${parsed.data.description ?? String(ex.description || "")},
        position = ${parsed.data.position ?? Number(ex.position || 10)},
        permissions = ${JSON.stringify(
          parsed.data.permissions ?? (Array.isArray(ex.permissions) ? ex.permissions : []),
        )}::jsonb,
        updated_at = now()
      WHERE id = ${id}
      RETURNING id, name, color, description, position, permissions, is_system
    `;

    await logAuditEvent({
      source: "roles",
      actorEmail: access.email,
      action: "ROLE_UPDATED",
      entity: "custom_roles",
      details: { id, name: parsed.data.name ?? String(ex.name) },
    });

    const r = updated[0] as Record<string, unknown>;
    return Response.json({
      role: {
        id: String(r.id),
        name: String(r.name),
        color: String(r.color),
        description: String(r.description || ""),
        position: Number(r.position || 0),
        permissions: Array.isArray(r.permissions) ? r.permissions.map(String) : [],
        isSystem: Boolean(r.is_system),
      },
    });
  } catch (err) {
    console.error("Role PATCH error:", err);
    return jsonError("Rol güncellenemedi.", 500);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);
  if (access.role !== "owner" && !access.permissions.includes("roles.manage")) {
    return jsonError("Rol silme yalnızca Genel Koordinatör yetkisindedir.", 403);
  }

  const { id } = await context.params;
  const sql = getSql();
  const rows = await sql`SELECT name, is_system FROM custom_roles WHERE id = ${id} LIMIT 1`;
  const row = rows[0] as Record<string, unknown> | undefined;
  if (!row) return jsonError("Rol bulunamadı.", 404);
  if (row.is_system) return jsonError("Sistem rolleri silinemez.", 400);

  await sql`DELETE FROM custom_roles WHERE id = ${id}`;
  await logAuditEvent({
    source: "roles",
    actorEmail: access.email,
    action: "ROLE_DELETED",
    entity: "custom_roles",
    details: { id, name: String(row.name) },
  });

  return Response.json({ ok: true });
}
