export type CommissionPresident = {
  firstName: string;
  lastName: string;
  role: string;
  imageUrl: string;
};

export function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return {
    firstName: parts.slice(0, -1).join(" "),
    lastName: parts[parts.length - 1],
  };
}

export function getPresidentFullName(president: CommissionPresident): string {
  return `${president.firstName} ${president.lastName}`.trim();
}

export function formatCommissionPresidentNames(presidents: CommissionPresident[]): string {
  return presidents
    .map(getPresidentFullName)
    .filter(Boolean)
    .join(", ");
}

export function isValidImageUrlOrData(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  if (value.startsWith("https://")) {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)) {
    return value.length <= 450_000;
  }
  return false;
}

export function parseCommissionPresidents(
  raw: unknown,
  fallbackPresidentName = "",
): CommissionPresident[] {
  let list: unknown[] = [];

  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        list = parsed;
      }
    } catch {
      list = [];
    }
  }

  const normalized: CommissionPresident[] = [];
  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const firstName = typeof obj.firstName === "string" ? obj.firstName.trim() : "";
    const lastName = typeof obj.lastName === "string" ? obj.lastName.trim() : "";
    const role =
      typeof obj.role === "string" && obj.role.trim()
        ? obj.role.trim()
        : "Komisyon Başkanı";
    const imageUrl =
      typeof obj.imageUrl === "string" && isValidImageUrlOrData(obj.imageUrl.trim())
        ? obj.imageUrl.trim()
        : "";

    if (firstName || lastName) {
      normalized.push({ firstName, lastName, role, imageUrl });
    }
    if (normalized.length >= 3) break;
  }

  if (normalized.length > 0) {
    return normalized;
  }

  const fallback = fallbackPresidentName.trim();
  if (!fallback) return [];

  return fallback
    .split(/[,&/]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 3)
    .map((name) => {
      const { firstName, lastName } = splitFullName(name);
      return {
        firstName,
        lastName,
        role: "Komisyon Başkanı",
        imageUrl: "",
      };
    });
}
