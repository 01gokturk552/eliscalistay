import { z } from "zod";
import { getPanelAccess, isSameOrigin, jsonError } from "@/lib/admin-auth";
import { logActivity } from "@/lib/activity-log";
import {
  applicationControlKeys,
  applicationControlMeta,
  ensureApplicationControlsSchema,
  getControlsFromSettingsRow,
} from "@/lib/application-controls";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  type: z.enum(applicationControlKeys),
  open: z.boolean(),
});

export async function GET() {
  try {
    const access = await getPanelAccess();
    if (!access.ok) return jsonError(access.message, access.status);
    if (!access.canManageContent) {
      return jsonError("Bu bölüme erişim izniniz yok.", 403);
    }

    const sql = getSql();
    await ensureApplicationControlsSchema(sql);
    const rows = await sql`
      SELECT
        application_open,
        delegate_applications_open,
        delegate_applications_updated_at,
        delegation_applications_open,
        delegation_applications_updated_at,
        team_applications_open,
        team_applications_updated_at
      FROM event_settings
      WHERE id = 1
    `;
    if (!rows[0]) {
      return jsonError("Etkinlik ayarları bulunamadı.", 404);
    }
    return Response.json(getControlsFromSettingsRow(rows[0]), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Failed to read application controls.", error);
    return jsonError("Başvuru durumları alınamadı.", 500);
  }
}

export async function PATCH(request: Request) {
  try {
    const access = await getPanelAccess();
    if (!access.ok) return jsonError(access.message, access.status);
    if (!isSameOrigin(request)) {
      return jsonError("İstek kaynağı doğrulanamadı.", 403);
    }
    if (!access.canManageContent) {
      return jsonError("Başvuru durumlarını yalnızca yetkili yöneticiler değiştirebilir.", 403);
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Geçersiz başvuru durumu isteği.", 400);
    }

    const { type, open } = parsed.data;
    const sql = getSql();
    await ensureApplicationControlsSchema(sql);

    const rows =
      type === "delegate"
        ? await sql`
            UPDATE event_settings
            SET
              delegate_applications_open = ${open},
              delegate_applications_updated_at = now(),
              application_open = (${open} OR COALESCE(delegation_applications_open, true) OR COALESCE(team_applications_open, true)),
              updated_at = now()
            WHERE id = 1
            RETURNING
              application_open,
              delegate_applications_open,
              delegate_applications_updated_at,
              delegation_applications_open,
              delegation_applications_updated_at,
              team_applications_open,
              team_applications_updated_at
          `
        : type === "delegation"
          ? await sql`
              UPDATE event_settings
              SET
                delegation_applications_open = ${open},
                delegation_applications_updated_at = now(),
                application_open = (COALESCE(delegate_applications_open, true) OR ${open} OR COALESCE(team_applications_open, true)),
                updated_at = now()
              WHERE id = 1
              RETURNING
                application_open,
                delegate_applications_open,
                delegate_applications_updated_at,
                delegation_applications_open,
                delegation_applications_updated_at,
                team_applications_open,
                team_applications_updated_at
            `
          : await sql`
              UPDATE event_settings
              SET
                team_applications_open = ${open},
                team_applications_updated_at = now(),
                application_open = (COALESCE(delegate_applications_open, true) OR COALESCE(delegation_applications_open, true) OR ${open}),
                updated_at = now()
              WHERE id = 1
              RETURNING
                application_open,
                delegate_applications_open,
                delegate_applications_updated_at,
                delegation_applications_open,
                delegation_applications_updated_at,
                team_applications_open,
                team_applications_updated_at
            `;

    if (!rows[0]) {
      return jsonError("Etkinlik ayarları bulunamadı.", 404);
    }

    const meta = applicationControlMeta[type];
    await logActivity({
      action: open ? "application_type_opened" : "application_type_closed",
      description: `${meta.label} ${open ? "açıldı" : "kapatıldı"}.`,
      actor: access.name || access.email,
      department: null,
    }).catch(() => {});

    return Response.json(
      {
        message: `${meta.label} ${open ? "açıldı." : "kapatıldı."}`,
        controls: getControlsFromSettingsRow(rows[0]),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Failed to update application control.", error);
    return jsonError("Başvuru durumu güncellenemedi.", 500);
  }
}
