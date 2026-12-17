import { z } from "zod";
import { getSql } from "@/lib/db";
import {
  applicationDepartmentIds,
  applicationDepartments,
} from "@/lib/content-types";
import type { PublicSiteData, SiteSettings } from "@/lib/content-types";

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
const safeImageUrl = z.string().max(500).refine(
  (value) =>
    value === "" ||
    (value.startsWith("/") && !value.startsWith("//")) ||
    (value.startsWith("https://") && httpsUrl.safeParse(value).success),
);

export const settingsInputSchema = z.object({
  eventDate: z.string().trim().min(1).max(100),
  venue: z.string().trim().min(1).max(240),
  instagramUrl: instagramUrl.max(300),
  applicationDeadline: z.string().max(40),
  applicationOpen: z.boolean(),
  applicationPolicyUrl: z.union([httpsUrl, z.literal("")]),
});

export const announcementInputSchema = z.object({
  title: z.string().trim().min(3).max(140),
  body: z.string().trim().min(3).max(3000),
  published: z.boolean(),
});

export const personInputSchema = z.object({
  section: z.enum(["team", "speaker"]),
  name: z.string().trim().min(2).max(100),
  title: z.string().trim().min(2).max(120),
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
  departmentAnswers: z.record(z.string(), z.string().trim().max(2000)),
  motivation: z.string().trim().min(20).max(2000),
  privacyAccepted: z.literal(true),
  website: z.string().max(0).optional(),
});

export const applicationInputSchema = baseApplicationInputSchema.superRefine(
  (application, context) => {
    const department = applicationDepartments[application.department];
    const allowedKeys = new Set([...department.fields.map((field) => field.key), "phone", "grade"]);
    const isFormTeam = ["PR", "SAHA", "FINANS", "PRESS", "AKADEMI"].includes(application.department);

    if (isFormTeam) {
      if (!/^0[0-9]{3} ?[0-9]{3} ?[0-9]{2} ?[0-9]{2}$/.test(application.departmentAnswers.phone ?? "")) {
        context.addIssue({ code: "custom", path: ["departmentAnswers", "phone"], message: "Geçerli bir telefon numarası girin." });
      }
      if (!["Hazırlık", "9. Sınıf", "10. Sınıf", "11. Sınıf", "12. Sınıf"].includes(application.departmentAnswers.grade ?? "")) {
        context.addIssue({ code: "custom", path: ["departmentAnswers", "grade"], message: "Sınıf seçin." });
      }
      if (application.motivation.split(/\s+/).filter(Boolean).length < 50) {
        context.addIssue({ code: "custom", path: ["motivation"], message: "En az 50 kelime girin." });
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

      if (field.type === "select" && answer && !field.options?.includes(answer)) {
        context.addIssue({
          code: "custom",
          path: ["departmentAnswers", field.key],
          message: "Geçerli bir seçenek belirleyin.",
        });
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
  // Fallback settings if database is unavailable
  let settings: SiteSettings = {
    eventDate: "Yakında",
    venue: "Yakında",
    instagramUrl: "https://www.instagram.com/eliscalistay/",
    applicationDeadline: "",
    applicationOpen: true,
    applicationPolicyUrl: "",
  };

  try {
    const sql = getSql();
    const settingsRows =
      await sql`SELECT event_date, venue, instagram_url, application_deadline, application_open, application_policy_url FROM event_settings WHERE id = 1`;
    const row = settingsRows[0];
    if (row) {
      settings = {
        eventDate: row.event_date ? String(row.event_date) : settings.eventDate,
        venue: row.venue ? String(row.venue) : settings.venue,
        instagramUrl: row.instagram_url
          ? String(row.instagram_url)
          : settings.instagramUrl,
        applicationDeadline: toIsoDate(row.application_deadline),
        applicationOpen: Boolean(row.application_open),
        applicationPolicyUrl: row.application_policy_url
          ? String(row.application_policy_url)
          : "",
      };
    }
  } catch (error) {
    console.error("Failed to load event_settings from database, using fallback.", error);
  }

  return {
    settings,
    announcements: [],
    activities: [],
    team: [],
    speakers: [],
    sponsors: [],
  };
}
