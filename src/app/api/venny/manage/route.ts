import { z } from "zod";
import { getSql } from "@/lib/db";
import { logAuditEvent } from "@/lib/custom-auth";
import { verifyVennyApiKey } from "@/lib/venny-auth";

const patchSettingsSchema = z.object({
  eventDate: z.string().trim().min(3).max(120).optional(),
  venue: z.string().trim().min(3).max(200).optional(),
  applicationOpen: z.boolean().optional(),
  instagramUrl: z.string().trim().max(250).optional(),
});

export async function GET(request: Request) {
  if (!verifyVennyApiKey(request)) {
    return Response.json({ error: "Yetkisiz Venny Studio erişimi." }, { status: 401 });
  }

  try {
    const sql = getSql();
    const [settings, roles, announcements] = await Promise.all([
      sql`SELECT event_date, venue, instagram_url, application_open, updated_at FROM event_settings WHERE id = 1 LIMIT 1`,
      sql`SELECT id, name, color, position, permissions FROM custom_roles ORDER BY position DESC`,
      sql`SELECT id, title, published, created_at FROM announcements ORDER BY created_at DESC LIMIT 20`,
    ]);

    return Response.json({
      site: "elis-calistay-2027",
      settings: settings[0] || null,
      roles,
      announcements,
    });
  } catch (err) {
    console.error("Venny manage GET error:", err);
    return Response.json({ error: "Veriler okunamadı." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!verifyVennyApiKey(request)) {
    return Response.json({ error: "Yetkisiz Venny Studio erişimi." }, { status: 401 });
  }

  const body = await request.json();
  const parsed = patchSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Geçersiz ayar güncellemesi." }, { status: 400 });
  }

  const sql = getSql();
  const exRows = await sql`SELECT event_date, venue, instagram_url, application_open FROM event_settings WHERE id = 1 LIMIT 1`;
  const ex = (exRows[0] as Record<string, unknown>) || {};

  const updated = await sql`
    UPDATE event_settings
    SET
      event_date = ${parsed.data.eventDate ?? String(ex.event_date || "")},
      venue = ${parsed.data.venue ?? String(ex.venue || "")},
      instagram_url = ${parsed.data.instagramUrl ?? String(ex.instagram_url || "")},
      application_open = ${parsed.data.applicationOpen ?? Boolean(ex.application_open)},
      updated_at = now()
    WHERE id = 1
    RETURNING event_date, venue, instagram_url, application_open, updated_at
  `;

  await logAuditEvent({
    source: "venny-studio",
    actorEmail: "venny-master-admin",
    action: "REMOTE_SETTINGS_UPDATED",
    entity: "event_settings",
    details: parsed.data,
  });

  return Response.json({ ok: true, settings: updated[0] || null });
}
