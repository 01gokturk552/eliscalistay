import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getSql } from "@/lib/db";
import type { PermissionKey } from "@/lib/permissions";

export const SESSION_COOKIE_NAME = "elis_session";
const SESSION_DAYS = 14;

let authTablesReady = false;

export async function ensureAuthTables() {
  if (authTablesReady) return;
  const sql = getSql();
  await sql`CREATE EXTENSION IF NOT EXISTS pgcrypto`.catch(() => {});
  await sql`
    CREATE TABLE IF NOT EXISTS auth_users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL UNIQUE,
      password_hash text NOT NULL,
      full_name text NOT NULL,
      phone text NOT NULL DEFAULT '',
      school text NOT NULL DEFAULT '',
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now(),
      last_login_at timestamptz
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS auth_sessions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      token_hash text NOT NULL UNIQUE,
      user_id uuid NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
      user_agent text NOT NULL DEFAULT '',
      ip_address text NOT NULL DEFAULT '',
      expires_at timestamptz NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS custom_roles (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL UNIQUE,
      color text NOT NULL DEFAULT '#0ea5e9',
      description text NOT NULL DEFAULT '',
      position integer NOT NULL DEFAULT 10,
      permissions jsonb NOT NULL DEFAULT '[]'::jsonb,
      is_system boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS user_roles (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
      role_id uuid NOT NULL REFERENCES custom_roles(id) ON DELETE CASCADE,
      assigned_by text NOT NULL DEFAULT '',
      assigned_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE(user_id, role_id)
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS venny_audit_log (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      source text NOT NULL DEFAULT 'admin',
      actor_email text NOT NULL DEFAULT '',
      action text NOT NULL,
      entity text NOT NULL DEFAULT '',
      details jsonb NOT NULL DEFAULT '{}'::jsonb,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `;
  await sql`
    INSERT INTO custom_roles (name, color, description, position, permissions, is_system)
    VALUES
      (
        'Genel Koordinatör',
        '#38bdf8',
        'Tüm sistem, roller, içerik, finans ve Venny Studio entegrasyonu üzerinde tam yetki.',
        100,
        '["admin.access","roles.manage","users.manage","content.manage","applications.view","applications.review","committees.manage","announcements.publish","finance.manage","sponsors.manage","settings.manage","venny.manage"]'::jsonb,
        true
      ),
      (
        'Genel Sekreterlik',
        '#0284c7',
        'Başvuru takibi, duyuru yönetimi ve içerik koordinasyonu.',
        80,
        '["admin.access","content.manage","applications.view","applications.review","announcements.publish","committees.manage"]'::jsonb,
        true
      ),
      (
        'Katılımcı',
        '#94a3b8',
        'Standart katılımcı hesabı.',
        10,
        '[]'::jsonb,
        true
      )
    ON CONFLICT (name) DO NOTHING
  `;
  authTablesReady = true;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export interface AuthUserWithRoles {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  school: string;
  isActive: boolean;
  isOwner: boolean;
  roles: {
    id: string;
    name: string;
    color: string;
    position: number;
    permissions: PermissionKey[];
  }[];
  permissions: PermissionKey[];
}

export async function createAuthSession(
  userId: string,
  meta?: { userAgent?: string | null; ipAddress?: string | null },
) {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  const sql = getSql();
  await sql`
    INSERT INTO auth_sessions (token_hash, user_id, user_agent, ip_address, expires_at)
    VALUES (
      ${tokenHash},
      ${userId},
      ${(meta?.userAgent || "").slice(0, 255)},
      ${(meta?.ipAddress || "").slice(0, 64)},
      ${expiresAt.toISOString()}
    )
  `;

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return { expiresAt };
}

export async function destroyAuthSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    try {
      const sql = getSql();
      await sql`DELETE FROM auth_sessions WHERE token_hash = ${hashSessionToken(rawToken)}`;
    } catch {
      // Silme başarısızsa yine de çerezi temizle
    }
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<AuthUserWithRoles | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const sql = getSql();
    const rows = await sql`
      SELECT
        u.id, u.email, u.full_name, u.phone, u.school, u.is_active,
        s.expires_at
      FROM auth_sessions s
      JOIN auth_users u ON u.id = s.user_id
      WHERE s.token_hash = ${hashSessionToken(rawToken)}
      LIMIT 1
    `;

    const row = rows[0] as Record<string, unknown> | undefined;
    if (!row) return null;
    if (!row.is_active) return null;
    if (new Date(String(row.expires_at)) < new Date()) return null;

    const email = String(row.email).toLowerCase();
    const ownerEmails = new Set(
      (process.env.ADMIN_EMAILS || "")
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean),
    );
    const isOwner = ownerEmails.has(email);

    const roleRows = await sql`
      SELECT r.id, r.name, r.color, r.position, r.permissions
      FROM user_roles ur
      JOIN custom_roles r ON r.id = ur.role_id
      WHERE ur.user_id = ${String(row.id)}
      ORDER BY r.position DESC, r.name ASC
    `;

    const roles = (roleRows as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      name: String(r.name),
      color: String(r.color || "#0ea5e9"),
      position: Number(r.position || 0),
      permissions: Array.isArray(r.permissions)
        ? (r.permissions.map(String) as PermissionKey[])
        : [],
    }));

    const permSet = new Set<PermissionKey>();
    for (const role of roles) {
      for (const p of role.permissions) permSet.add(p);
    }

    return {
      id: String(row.id),
      email,
      fullName: String(row.full_name),
      phone: String(row.phone || ""),
      school: String(row.school || ""),
      isActive: Boolean(row.is_active),
      isOwner: isOwner || roles.some((r) => r.name === "Genel Koordinatör"),
      roles,
      permissions: Array.from(permSet),
    };
  } catch {
    return null;
  }
}

export async function logAuditEvent(params: {
  source?: string;
  actorEmail?: string;
  action: string;
  entity?: string;
  details?: Record<string, unknown>;
}) {
  try {
    const sql = getSql();
    await sql`
      INSERT INTO venny_audit_log (source, actor_email, action, entity, details)
      VALUES (
        ${params.source || "admin"},
        ${params.actorEmail || ""},
        ${params.action},
        ${params.entity || ""},
        ${JSON.stringify(params.details || {})}::jsonb
      )
    `;
  } catch {
    // Log yazılamazsa ana işlemi durdurma
  }
}
