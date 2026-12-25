import { applicationDepartments } from "@/lib/content-types";

export type AnnouncementCategoryOption = {
  id: string;
  label: string;
  shortLabel: string;
  group: "main" | "department";
};

export const MAIN_ANNOUNCEMENT_CATEGORIES: AnnouncementCategoryOption[] = [
  { id: "genel", label: "Genel Duyurular", shortLabel: "Genel", group: "main" },
  { id: "delege", label: "Delege Duyuruları", shortLabel: "Delege", group: "main" },
  { id: "delegasyon", label: "Delegasyon Duyuruları", shortLabel: "Delegasyon", group: "main" },
  { id: "ekip", label: "Ekip Duyuruları", shortLabel: "Ekip", group: "main" },
  { id: "akademik", label: "Akademik Kadro Duyuruları", shortLabel: "Akademik Kadro", group: "main" },
  { id: "komisyon", label: "Komisyon Duyuruları", shortLabel: "Komisyonlar", group: "main" },
];

const NON_DEPARTMENT_IDS = new Set(["DELEGE", "DELEGASYON"]);

export const DEPARTMENT_ANNOUNCEMENT_CATEGORIES: AnnouncementCategoryOption[] = Object.entries(
  applicationDepartments,
)
  .filter(([key]) => !NON_DEPARTMENT_IDS.has(key))
  .map(([key, def]) => {
    const cleanName = key === "IT" ? "IT" : def.name;
    return {
      id: `dept-${key.toLowerCase()}`,
      label: `${cleanName} Duyuruları`,
      shortLabel: cleanName,
      group: "department" as const,
    };
  });

export const ALL_ANNOUNCEMENT_CATEGORIES: AnnouncementCategoryOption[] = [
  ...MAIN_ANNOUNCEMENT_CATEGORIES,
  ...DEPARTMENT_ANNOUNCEMENT_CATEGORIES,
];

export const VALID_ANNOUNCEMENT_CATEGORY_IDS = new Set(
  ALL_ANNOUNCEMENT_CATEGORIES.map((c) => c.id),
);

const CATEGORY_MAP = new Map(
  ALL_ANNOUNCEMENT_CATEGORIES.map((c) => [c.id, c]),
);

export function getAnnouncementCategoryLabel(id: string): string {
  return CATEGORY_MAP.get(id)?.shortLabel ?? id;
}

export function getAnnouncementCategoryFullLabel(id: string): string {
  return CATEGORY_MAP.get(id)?.label ?? id;
}

export function parseAnnouncementCategories(value: unknown): string[] {
  if (Array.isArray(value)) {
    const filtered = value
      .map((item) => String(item).trim())
      .filter((item) => VALID_ANNOUNCEMENT_CATEGORY_IDS.has(item));
    return filtered.length > 0 ? Array.from(new Set(filtered)) : ["genel"];
  }
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return parseAnnouncementCategories(parsed);
    } catch {
      return VALID_ANNOUNCEMENT_CATEGORY_IDS.has(value.trim()) ? [value.trim()] : ["genel"];
    }
  }
  return ["genel"];
}

export function isRecentAnnouncement(dateStr?: string, withinDays = 7): boolean {
  if (!dateStr) return false;
  const time = new Date(dateStr).getTime();
  if (Number.isNaN(time)) return false;
  const diff = Date.now() - time;
  return diff >= -86_400_000 && diff <= withinDays * 86_400_000;
}

export function formatAnnouncementDate(dateStr?: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function getAnnouncementExcerpt(summary: string | undefined, body: string, maxLen = 120): string {
  const source = (summary && summary.trim()) || body.trim();
  if (source.length <= maxLen) return source;
  return `${source.slice(0, maxLen).trimEnd()}…`;
}

export function toDatetimeLocalValue(dateStr?: string): string {
  const date = dateStr ? new Date(dateStr) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
