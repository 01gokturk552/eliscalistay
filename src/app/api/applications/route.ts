import { metric } from "@vercel/functions";
import { getSql } from "@/lib/db";
import { applicationInputSchema } from "@/lib/site-data";
import { isSameOrigin } from "@/lib/admin-auth";
import { createHash, randomBytes } from "node:crypto";
import { applicationDepartments } from "@/lib/content-types";
import {
  APPLICATION_CLOSED_MESSAGE,
  ensureApplicationControlsSchema,
  getApplicationControlKey,
  getControlsFromSettingsRow,
} from "@/lib/application-controls";

export async function POST(request: Request) {
  const startedAt = performance.now();
  let outcome = "success";
  let department = "unknown";

  try {
    if (!isSameOrigin(request)) {
      outcome = "origin_rejected";
      return Response.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = applicationInputSchema.safeParse(body);
    if (!parsed.success) {
      outcome = "invalid";
      return Response.json(
        { error: "Lütfen form alanlarını ve onay kutusunu kontrol edin." },
        { status: 400 },
      );
    }

    const application = parsed.data;
    department = application.department;
    if (application.website) {
      outcome = "spam_rejected";
      return Response.json({ error: "Başvuru doğrulanamadı." }, { status: 400 });
    }
    const delegationMembers: Array<Record<string, string>> = application.department === "DELEGASYON"
      ? JSON.parse(application.departmentAnswers.participants ?? "[]") as Array<Record<string, string>>
      : [];

    const sql = getSql();
    const hasCommissionPreferences = applicationDepartments[application.department].fields.some((field) => field.key === "firstCommission" || field.key === "secondCommission");
    if (hasCommissionPreferences || application.department === "DELEGASYON") {
      const commissionRows = await sql`SELECT name FROM commissions WHERE visible = true ORDER BY sort_order`;
      const defaultCommissionNames = applicationDepartments.DELEGE.fields.find((field) => field.key === "firstCommission")?.options ?? [];
      const allowedCommissionNames = new Set(commissionRows.length ? commissionRows.map((row) => String(row.name)) : defaultCommissionNames);
      const individualPreferences = [application.departmentAnswers.firstCommission, application.departmentAnswers.secondCommission].filter(Boolean);
      const delegationPreferences = delegationMembers.flatMap((member) => [member.firstCommission, member.secondCommission]).filter(Boolean);
      if ([...individualPreferences, ...delegationPreferences].some((name) => !allowedCommissionNames.has(name))) {
        outcome = "invalid";
        return Response.json({ error: "Komisyon tercihlerinden biri güncel listede bulunmuyor. Lütfen tercihlerinizi yenileyip tekrar gönderin." }, { status: 400 });
      }
    }
    await ensureApplicationControlsSchema(sql);
    const settingsRows = await sql`SELECT application_open, delegate_applications_open, delegation_applications_open, team_applications_open, application_deadline, application_policy_url, application_capacity, participant_capacity FROM event_settings WHERE id = 1`;
    const settings = settingsRows[0];

    if (!settings) {
      outcome = "configuration_error";
      return Response.json({ error: "Başvuru ayarları henüz yapılmamış." }, { status: 503 });
    }

    const controls = getControlsFromSettingsRow(settings);
    const controlKey = getApplicationControlKey(application.department);
    if (!controls[controlKey].open) {
      outcome = "closed";
      return Response.json({ error: APPLICATION_CLOSED_MESSAGE }, { status: 409 });
    }

    if (!settings.application_policy_url) {
      outcome = "configuration_error";
      return Response.json(
        { error: "Başvurular açılmadan önce aydınlatma metni yönetim paneline eklenmeli." },
        { status: 503 },
      );
    }

    if (
      settings.application_deadline &&
      new Date(String(settings.application_deadline)).getTime() <= Date.now()
    ) {
      outcome = "closed";
      return Response.json({ error: APPLICATION_CLOSED_MESSAGE }, { status: 409 });
    }

    const referencePhoto = application.departmentAnswers.samplePhoto ?? null;
    const trackingToken = randomBytes(32).toString("hex");
    const trackingTokenHash = createHash("sha256").update(trackingToken).digest("hex");
    const capacity = Number(application.department === "DELEGE" || application.department === "DELEGASYON" ? settings.participant_capacity : settings.application_capacity) || null;
    const capacityKey = application.department === "DELEGE" || application.department === "DELEGASYON" ? "participant" : "team";
    const inserted = await sql`WITH capacity_lock AS (SELECT pg_advisory_xact_lock(hashtext(${capacityKey}))), current_count AS (SELECT count(*)::int AS total FROM applications, capacity_lock WHERE ((${capacityKey} = 'participant' AND department IN ('DELEGE','DELEGASYON')) OR (${capacityKey} = 'team' AND department NOT IN ('DELEGE','DELEGASYON'))) AND status <> 'rejected') INSERT INTO applications (full_name, email, school_or_workplace, interest_area, motivation, department, department_answers, reference_photo, tracking_token_hash) SELECT ${application.fullName}, ${application.email}, ${application.schoolOrWorkplace}, ${application.department}, ${application.motivation}, ${application.department}, ${JSON.stringify(application.departmentAnswers)}::jsonb, ${referencePhoto}, ${trackingTokenHash} FROM current_count WHERE ${capacity}::int IS NULL OR current_count.total < ${capacity}::int RETURNING id`;
    if (!inserted.length) {
      outcome = "capacity_reached";
      return Response.json({ error: "Başvuru kontenjanı doldu." }, { status: 409 });
    }
    if (delegationMembers.length) {
      const applicationId = String(inserted[0].id);
      await sql`INSERT INTO delegation_members (application_id, full_name) SELECT ${applicationId}, member.full_name FROM jsonb_to_recordset(${JSON.stringify(delegationMembers)}::jsonb) AS member(full_name text)`;
    }
    return Response.json({ message: "Başvurunuz alındı.", trackingToken }, { status: 201 });
  } catch (error) {
    outcome = "error";
    console.error("Failed to save department application.", error);
    return Response.json({ error: "Başvuru kaydedilemedi. Lütfen daha sonra tekrar deneyin." }, { status: 500 });
  } finally {
    metric("applications.submission_attempts", 1, { outcome, department });
    if (outcome === "success") {
      metric("applications.submitted", 1, { outcome, department });
    }
    metric("applications.duration_ms", performance.now() - startedAt, {
      outcome,
      department,
    });
  }
}
