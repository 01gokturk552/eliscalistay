import { headers } from "next/headers";
import { getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/custom-auth";
import {
  isApplicationDepartment,
  type ApplicationDepartmentId,
} from "@/lib/content-types";

export type PanelRole = "owner" | "admin" | "president" | "member";

export type PanelAccess =
  | {
      ok: true;
      email: string;
      role: PanelRole;
      department: ApplicationDepartmentId | null;
      canManageContent: boolean;
      canReviewApplications: boolean;
      canPostAnnouncements: boolean;
      canManageRoles: boolean;
      permissions: string[];
      customRoles: { id: string; name: string; color: string }[];
      name: string;
      memberId: string | null;
    }
  | {
      ok: false;
      status: 401 | 403 | 503;
      message: string;
    };

function getClientIp(forwarded: string | null, realIp: string | null) {
  const first = forwarded?.split(",")[0]?.trim();
  return first || realIp?.trim() || "";
}

export async function getPanelAccess(): Promise<PanelAccess> {
  const nativeUser = await getSessionUser();
  if (!nativeUser) {
    return {
      ok: false,
      status: 401,
      message: "Oturum açmanız gerekiyor.",
    };
  }

  const perms = nativeUser.permissions;
  const isOwner = nativeUser.isOwner;
  const hasAdminPanel = isOwner || perms.includes("admin.access");

  if (!hasAdminPanel) {
    return {
      ok: false,
      status: 403,
      message: "Yönetim paneli için gerekli rol yetkiniz bulunmuyor.",
    };
  }

  const headerList = await headers();
  const ip = getClientIp(
    headerList.get("x-forwarded-for"),
    headerList.get("x-real-ip"),
  );

  // Opsiyonel panel_members departman eşleştirmesi
  let department: ApplicationDepartmentId | null = null;
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT id, department FROM panel_members WHERE lower(email) = ${nativeUser.email} LIMIT 1
    `;
    const member = rows[0] as Record<string, unknown> | undefined;
    if (member) {
      if (member.department && isApplicationDepartment(member.department)) {
        department = member.department;
      }
      await sql`
        UPDATE panel_members
        SET last_ip = ${ip || null}, last_seen_at = now()
        WHERE id = ${String(member.id)}
      `;
    }
  } catch {
    // panel_members opsiyoneldir
  }

  const panelRole: PanelRole = isOwner
    ? "owner"
    : perms.includes("content.manage") || perms.includes("settings.manage")
    ? "admin"
    : perms.includes("applications.review")
    ? "president"
    : "member";

  return {
    ok: true,
    email: nativeUser.email,
    role: panelRole,
    department,
    canManageContent: isOwner || perms.includes("content.manage"),
    canReviewApplications: isOwner || perms.includes("applications.review"),
    canPostAnnouncements: isOwner || perms.includes("announcements.publish"),
    canManageRoles: isOwner || perms.includes("roles.manage") || perms.includes("users.manage"),
    permissions: perms,
    customRoles: nativeUser.roles.map((r) => ({ id: r.id, name: r.name, color: r.color })),
    name: nativeUser.fullName,
    memberId: nativeUser.id,
  };
}

export function hasDepartmentAccess(
  access: Extract<PanelAccess, { ok: true }>,
  department: ApplicationDepartmentId,
) {
  return access.canManageContent || access.department === department;
}

export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}
