import { z } from "zod";
import { getSql } from "@/lib/db";
import {
  applicationDepartmentIds,
  applicationDepartments,
} from "@/lib/content-types";
import { parseCommissionPresidents } from "@/lib/commission-presidents";
import { ensureCurrentCommissions } from "@/lib/commissions";
import { parseAnnouncementCategories } from "@/lib/announcements";
import {
  ensureApplicationControlsSchema,
  getControlsFromSettingsRow,
} from "@/lib/application-controls";
import { defaultSiteSettings, initialPublicSiteData, type PublicSiteData, type SiteSettings } from "@/lib/content-types";

const isHttpsUrl = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

const httpsUrl = z.string().url().max(500).refine(
  isHttpsUrl,
  "HTTPS URL required.",
);
const instagramUrl = httpsUrl.refine((value) => {
  try {
    const hostname = new URL(value).hostname;
    return hostname === "instagram.com" || hostname === "www.instagram.com";
  } catch {
    return false;
  }
});
const safeImageUrl = z.string().max(450_000).refine(
  (value) =>
    value === "" ||
    (value.startsWith("/") && !value.startsWith("//")) ||
    (value.startsWith("https://") && httpsUrl.safeParse(value).success) ||
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value),
);

export const settingsInputSchema = z.object({
  eventDate: z.string().trim().min(1).max(100),
  eventDurationDays: z.number().int().min(1).max(3),
  venue: z.string().trim().min(1).max(240),
  instagramUrl: instagramUrl.max(300),
  contactEmail: z.union([z.string().trim().email().max(254), z.literal("")]),
  applicationDeadline: z.string().max(40),
  applicationOpen: z.boolean(),
  applicationPolicyUrl: z.union([httpsUrl, z.literal("")]),
  applicationCapacity: z.number().int().positive().max(10000).nullable(),
  participantCapacity: z.number().int().positive().max(10000).nullable(),
  participationFee: z.string().trim().max(500),
  delegateFee: z.number().int().min(0).max(1000000),
  delegationFee: z.number().int().min(0).max(1000000),
  paymentDeadline: z.union([z.literal(""), z.iso.date()]),
  includedServices: z.string().trim().max(3000),
  paymentMethods: z.string().trim().max(1000),
  refundPolicy: z.string().trim().max(3000),
});

export const announcementInputSchema = z.object({
  title: z.string().trim().min(3).max(140),
  summary: z.string().trim().max(400).optional().default(""),
  body: z.string().trim().min(3).max(4000),
  categories: z.array(z.string().trim().min(2).max(40)).min(1).max(20).optional().default(["genel"]),
  publishedAt: z.string().trim().max(60).optional().default(""),
  published: z.boolean(),
});

export const personInputSchema = z.object({
  section: z.enum(["team", "speaker"]),
  name: z.string().trim().min(2).max(100),
  title: z.string().trim().min(2).max(120),
  bio: z.string().trim().max(1000).default(""),
  imageUrl: safeImageUrl,
  sortOrder: z.number().int().min(0).max(1000),
  visible: z.boolean(),
});

export const sponsorInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  logoUrl: safeImageUrl,
  websiteUrl: z.union([httpsUrl, z.literal("")]),
  sortOrder: z.number().int().min(0).max(1000),
  visible: z.boolean(),
});

export const scheduleInputSchema = z.object({
  dayNumber: z.number().int().min(1).max(3),
  startTime: z.string().max(5).regex(/^(?:[01]\d|2[0-3]):[0-5]\d$|^$/),
  endTime: z.string().max(5).regex(/^(?:[01]\d|2[0-3]):[0-5]\d$|^$/),
  title: z.string().trim().min(2).max(160),
  category: z.enum(["opening", "conference", "committee", "meal", "break", "closing", "other"]),
  details: z.string().trim().max(1000),
  sortOrder: z.number().int().min(0).max(1000),
  visible: z.boolean(),
});

export const memberInputSchema = z.object({
  email: z.string().trim().email().max(254),
  role: z.enum(["admin", "president", "member"]),
  department: z.enum(["PR", "SAHA", "IT", "FINANS", "IK"]).nullable(),
  allowedIps: z.array(z.string().trim().min(3).max(45)).max(20),
});

const baseApplicationInputSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  schoolOrWorkplace: z.string().trim().min(2).max(160),
  department: z.enum(applicationDepartmentIds),
  departmentAnswers: z.record(z.string(), z.string().trim().max(40000)),
  motivation: z.string().trim().min(20).max(2000),
  privacyAccepted: z.literal(true),
  website: z.string().max(0).optional(),
});

const delegationRosterSchema = z.array(z.object({
  fullName: z.string().trim().min(2).max(120),
  schoolOrWorkplace: z.string().trim().min(2).max(160),
  grade: z.enum(["Hazırlık", "9", "10", "11", "12", "Mezun"]),
  email: z.string().trim().email().max(254),
  firstCommission: z.string().trim().min(2).max(120),
  secondCommission: z.string().trim().min(2).max(120),
  phone: z.string().regex(/^0[0-9]{3} ?[0-9]{3} ?[0-9]{2} ?[0-9]{2}$/),
  experience: z.string().trim().max(1200),
})).min(5).max(20);

export const applicationInputSchema = baseApplicationInputSchema.superRefine(
  (application, context) => {
    const department = applicationDepartments[application.department];
    const allowedKeys = new Set([...department.fields.map((field) => field.key), ...(application.department === "DELEGASYON" ? ["participants"] : [])]);
    const isFormTeam = ["PR", "SAHA", "FINANS", "PRESS", "AKADEMI"].includes(application.department);
    const minMotivationWords = application.department === "DELEGE" ? 100 : isFormTeam || application.department === "DELEGASYON" ? 50 : 0;

    if (isFormTeam || application.department === "DELEGE" || application.department === "DELEGASYON") {
      if (!/^0[0-9]{3} ?[0-9]{3} ?[0-9]{2} ?[0-9]{2}$/.test(application.departmentAnswers.phone ?? "")) {
        context.addIssue({ code: "custom", path: ["departmentAnswers", "phone"], message: "Geçerli bir telefon numarası girin." });
      }
    }

    if (isFormTeam) {
      if (!["Hazırlık", "9. Sınıf", "10. Sınıf", "11. Sınıf", "12. Sınıf"].includes(application.departmentAnswers.grade ?? "")) {
        context.addIssue({ code: "custom", path: ["departmentAnswers", "grade"], message: "Sınıf seçin." });
      }
    }
    if (minMotivationWords && application.motivation.split(/\s+/).filter(Boolean).length < minMotivationWords) {
      context.addIssue({ code: "custom", path: ["motivation"], message: `Motivasyon yanıtı en az ${minMotivationWords} kelime olmalı.` });
    }

    if (application.department === "DELEGASYON") {
      const roster = z.string().transform((raw, context) => {
        try { return JSON.parse(raw) as unknown; }
        catch { context.addIssue({ code: "custom", message: "Delegasyon katılımcı listesi okunamadı." }); return null; }
      }).pipe(delegationRosterSchema).safeParse(application.departmentAnswers.participants ?? "");
      const count = Number(application.departmentAnswers.participantCount);
      if (!Number.isInteger(count) || count < 5 || count > 20 || !roster.success || (roster.success && roster.data.length !== count)) {
        context.addIssue({ code: "custom", path: ["departmentAnswers", "participants"], message: "Delegasyon listesi 5–20 kişi arasında olmalı ve katılımcı sayısıyla eşleşmeli." });
      }
    }

    for (const field of department.fields) {
      const answer = application.departmentAnswers[field.key] ?? "";
      if (field.required && answer.length === 0) {
        context.addIssue({
          code: "custom",
          path: ["departmentAnswers", field.key],
          message: "Bu alan zorunludur.",
        });
      } else if (answer.length < (field.minLength ?? 0)) {
        context.addIssue({
          code: "custom",
          path: ["departmentAnswers", field.key],
          message: `En az ${field.minLength} karakter girin.`,
        });
      }

      if (answer.length > field.maxLength) {
        context.addIssue({
          code: "custom",
          path: ["departmentAnswers", field.key],
          message: `En fazla ${field.maxLength} karakter girin.`,
        });
      }

      if (field.type === "select" && answer && !["firstCommission", "secondCommission"].includes(field.key) && !field.options?.includes(answer)) {
        context.addIssue({
          code: "custom",
          path: ["departmentAnswers", field.key],
          message: "Geçerli bir seçenek belirleyin.",
        });
      }

      if (field.type === "number" && answer) {
        const number = Number(answer);
        if (!Number.isInteger(number) || (field.min !== undefined && number < field.min) || (field.max !== undefined && number > field.max)) {
          context.addIssue({ code: "custom", path: ["departmentAnswers", field.key], message: `Değer ${field.min ?? ""}–${field.max ?? ""} aralığında olmalı.` });
        }
      }

      if (field.type === "url" && answer) {
        try {
          if (new URL(answer).protocol !== "https:") {
            throw new Error("URL must use HTTPS.");
          }
        } catch {
          context.addIssue({
            code: "custom",
            path: ["departmentAnswers", field.key],
            message: "HTTPS ile başlayan geçerli bir bağlantı girin.",
          });
        }
      }
    }

    for (const key of Object.keys(application.departmentAnswers)) {
      if (!allowedKeys.has(key)) {
        context.addIssue({
          code: "custom",
          path: ["departmentAnswers", key],
          message: "Bu departman için geçersiz bir alan gönderildi.",
        });
      }
    }
  },
);

function toIsoDate(value: unknown) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) {
    throw new Error("Database returned an invalid timestamp.");
  }
  return date.toISOString();
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  let settings: SiteSettings = defaultSiteSettings;
  let announcements: PublicSiteData["announcements"] = [];
  let team: PublicSiteData["team"] = [];
  let speakers: PublicSiteData["speakers"] = [];
  let sponsors: PublicSiteData["sponsors"] = [];
  let commissions: PublicSiteData["commissions"] = initialPublicSiteData.commissions;

  try {
    const sql = getSql();
    await ensureApplicationControlsSchema(sql);
    const settingsRows =
      await sql`SELECT event_date, event_duration_days, venue, instagram_url, contact_email, application_deadline, application_open, delegate_applications_open, delegate_applications_updated_at, delegation_applications_open, delegation_applications_updated_at, team_applications_open, team_applications_updated_at, application_policy_url, application_capacity, participant_capacity, participation_fee, delegate_fee, delegation_fee, payment_deadline, included_services, payment_methods, refund_policy FROM event_settings WHERE id = 1`;
    const row = settingsRows[0];
    if (row) {
      const controls = getControlsFromSettingsRow(row);
      settings = {
        eventDate: row.event_date ? String(row.event_date) : settings.eventDate,
        eventDurationDays: Number(row.event_duration_days ?? settings.eventDurationDays),
        venue: row.venue ? String(row.venue) : settings.venue,
        instagramUrl: row.instagram_url
          ? String(row.instagram_url)
          : settings.instagramUrl,
        contactEmail: row.contact_email ? String(row.contact_email) : "",
        applicationDeadline: toIsoDate(row.application_deadline),
        applicationOpen: Boolean(row.application_open),
        delegateApplicationsOpen: controls.delegate.open,
        delegateApplicationsUpdatedAt: controls.delegate.updatedAt,
        delegationApplicationsOpen: controls.delegation.open,
        delegationApplicationsUpdatedAt: controls.delegation.updatedAt,
        teamApplicationsOpen: controls.team.open,
        teamApplicationsUpdatedAt: controls.team.updatedAt,
        applicationPolicyUrl: row.application_policy_url
          ? String(row.application_policy_url)
          : "",
        applicationCapacity: row.application_capacity == null ? null : Number(row.application_capacity),
        participantCapacity: row.participant_capacity == null ? null : Number(row.participant_capacity),
        participationFee: String(row.participation_fee ?? ""),
        delegateFee: Number(row.delegate_fee ?? settings.delegateFee),
        delegationFee: Number(row.delegation_fee ?? settings.delegationFee),
        paymentDeadline: row.payment_deadline ? String(row.payment_deadline).slice(0, 10) : settings.paymentDeadline,
        includedServices: String(row.included_services ?? ""),
        paymentMethods: String(row.payment_methods ?? ""),
        refundPolicy: String(row.refund_policy ?? ""),
      };
    }
    await sql`ALTER TABLE commissions ADD COLUMN IF NOT EXISTS presidents JSONB NOT NULL DEFAULT '[]'::jsonb`.catch(() => {});
    await ensureCurrentCommissions(sql);
    await sql`ALTER TABLE announcements ADD COLUMN IF NOT EXISTS summary text NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS categories jsonb NOT NULL DEFAULT '["genel"]'::jsonb, ADD COLUMN IF NOT EXISTS published_at timestamptz NOT NULL DEFAULT now()`.catch(() => {});
    await sql`UPDATE people SET title = REPLACE(title, 'IT (Bilgi Teknolojileri)', 'IT') WHERE title LIKE '%IT (Bilgi Teknolojileri)%'`.catch(() => {});
    const [announcementRows, teamRows, speakerRows, sponsorRows, commissionRows] = await Promise.all([
      sql`SELECT id, title, summary, body, categories, published_at, author_label, created_at FROM announcements WHERE published = true ORDER BY COALESCE(published_at, created_at) DESC, created_at DESC LIMIT 50`,
      sql`SELECT id, name, title, image_url, bio FROM people WHERE section = 'team' AND visible = true ORDER BY sort_order, created_at`,
      sql`SELECT id, name, title, image_url, bio FROM people WHERE section = 'speaker' AND visible = true ORDER BY sort_order, created_at`,
      sql`SELECT id, name, logo_url, website_url FROM sponsors WHERE visible = true ORDER BY sort_order, created_at`,
      sql`SELECT id, slug, name, description, president_name, presidents, topics, sort_order, visible, created_at, updated_at FROM commissions WHERE visible = true ORDER BY sort_order, created_at`,
    ]);
    announcements = announcementRows.map((item) => ({
      id: String(item.id),
      title: String(item.title),
      summary: String(item.summary ?? ""),
      body: String(item.body),
      categories: parseAnnouncementCategories(item.categories),
      publishedAt: toIsoDate(item.published_at ?? item.created_at),
      authorLabel: String(item.author_label ?? ""),
      createdAt: toIsoDate(item.created_at),
    }));
    const mapPeople = (rows: typeof teamRows) => rows.map((item) => ({
      id: String(item.id), name: String(item.name),
      title: String(item.title).replaceAll("IT (Bilgi Teknolojileri)", "IT"),
      imageUrl: String(item.image_url ?? ""), bio: String(item.bio ?? ""),
    }));
    team = mapPeople(teamRows);
    speakers = mapPeople(speakerRows);
    sponsors = sponsorRows.map((item) => ({
      id: String(item.id), name: String(item.name), logoUrl: String(item.logo_url ?? ""),
      websiteUrl: String(item.website_url ?? ""),
    }));
    commissions = commissionRows.length ? commissionRows.map((item) => {
      const presidentName = String(item.president_name ?? "");
      const presidents = parseCommissionPresidents(item.presidents, presidentName);
      return {
        id: String(item.id), slug: String(item.slug), name: String(item.name), description: String(item.description ?? ""),
        presidentName, presidents, topics: Array.isArray(item.topics) ? item.topics.map(String) : [],
        sortOrder: Number(item.sort_order), visible: Boolean(item.visible), createdAt: toIsoDate(item.created_at), updatedAt: toIsoDate(item.updated_at),
      };
    }) : initialPublicSiteData.commissions;
  } catch (error) {
    console.error("Failed to load public site content; using fallback values.", error);
  }

  return {
    settings,
    announcements,
    activities: [],
    team,
    speakers,
    sponsors,
    commissions,
  };
}
