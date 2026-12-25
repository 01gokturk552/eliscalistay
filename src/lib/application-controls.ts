import type { NeonQueryFunction } from "@neondatabase/serverless";
import type { ApplicationDepartmentId, SiteSettings } from "@/lib/content-types";

export const DEFAULT_EVENT_NAME = "ELİS Ulusal Forum";

export function getApplicationClosedMessage(eventName?: string): string {
  const resolvedName = (eventName ?? "").trim() || DEFAULT_EVENT_NAME;
  return `Başvurular ${resolvedName} Organizasyon Ekibi tarafından kapatılmıştır. İlginiz için teşekkür ederiz. Yeni başvuru dönemleri için duyurularımızı takip edebilirsiniz.`;
}

export const APPLICATION_CLOSED_MESSAGE = getApplicationClosedMessage();

export const applicationControlKeys = ["delegate", "delegation", "team"] as const;
export type ApplicationControlKey = (typeof applicationControlKeys)[number];

export type ApplicationControlState = {
  open: boolean;
  updatedAt: string;
};

export type ApplicationControlsMap = Record<ApplicationControlKey, ApplicationControlState>;

export const applicationControlMeta: Record<
  ApplicationControlKey,
  { label: string; shortLabel: string; description: string; href: string }
> = {
  delegate: {
    label: "Delege Başvuruları",
    shortLabel: "Delege",
    description: "Bireysel delege başvuru formunun kabul durumunu yönetin.",
    href: "/basvuru/delege",
  },
  delegation: {
    label: "Delegasyon Başvuruları",
    shortLabel: "Delegasyon",
    description: "Okul ve kurum delegasyon başvuru formunun kabul durumunu yönetin.",
    href: "/basvuru/delegasyon",
  },
  team: {
    label: "Ekip Başvuruları",
    shortLabel: "Ekip",
    description: "Tüm departman ekip başvuru formlarının kabul durumunu yönetin.",
    href: "/basvuru/ekip",
  },
};

export function getApplicationControlKey(
  department: ApplicationDepartmentId,
): ApplicationControlKey {
  if (department === "DELEGE") return "delegate";
  if (department === "DELEGASYON") return "delegation";
  return "team";
}

export function isApplicationTypeOpen(
  settings: Pick<
    SiteSettings,
    | "applicationOpen"
    | "delegateApplicationsOpen"
    | "delegationApplicationsOpen"
    | "teamApplicationsOpen"
  >,
  key: ApplicationControlKey,
): boolean {
  if (key === "delegate") {
    return settings.delegateApplicationsOpen ?? settings.applicationOpen;
  }
  if (key === "delegation") {
    return settings.delegationApplicationsOpen ?? settings.applicationOpen;
  }
  return settings.teamApplicationsOpen ?? settings.applicationOpen;
}

export function getControlsFromSettingsRow(row: Record<string, unknown>): ApplicationControlsMap {
  const legacyOpen = row.application_open == null ? true : Boolean(row.application_open);
  const toIso = (value: unknown) => {
    if (!value) return "";
    const date = value instanceof Date ? value : new Date(String(value));
    return Number.isNaN(date.getTime()) ? "" : date.toISOString();
  };

  return {
    delegate: {
      open:
        row.delegate_applications_open == null
          ? legacyOpen
          : Boolean(row.delegate_applications_open),
      updatedAt: toIso(row.delegate_applications_updated_at),
    },
    delegation: {
      open:
        row.delegation_applications_open == null
          ? legacyOpen
          : Boolean(row.delegation_applications_open),
      updatedAt: toIso(row.delegation_applications_updated_at),
    },
    team: {
      open:
        row.team_applications_open == null
          ? legacyOpen
          : Boolean(row.team_applications_open),
      updatedAt: toIso(row.team_applications_updated_at),
    },
  };
}

let schemaReady = false;

export async function ensureApplicationControlsSchema(
  sql: NeonQueryFunction<false, false>,
) {
  if (schemaReady) return;
  try {
    await sql`
      ALTER TABLE event_settings
        ADD COLUMN IF NOT EXISTS delegate_applications_open boolean,
        ADD COLUMN IF NOT EXISTS delegate_applications_updated_at timestamptz,
        ADD COLUMN IF NOT EXISTS delegation_applications_open boolean,
        ADD COLUMN IF NOT EXISTS delegation_applications_updated_at timestamptz,
        ADD COLUMN IF NOT EXISTS team_applications_open boolean,
        ADD COLUMN IF NOT EXISTS team_applications_updated_at timestamptz
    `;
    await sql`
      UPDATE event_settings
      SET
        delegate_applications_open = COALESCE(delegate_applications_open, application_open, true),
        delegation_applications_open = COALESCE(delegation_applications_open, application_open, true),
        team_applications_open = COALESCE(team_applications_open, application_open, true)
      WHERE
        delegate_applications_open IS NULL
        OR delegation_applications_open IS NULL
        OR team_applications_open IS NULL
    `;
    schemaReady = true;
  } catch (error) {
    console.error("Failed to ensure application control columns.", error);
  }
}
