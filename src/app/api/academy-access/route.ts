import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { getSessionUser } from "@/lib/custom-auth";
import { getSql } from "@/lib/db";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ allowed: false });
  }

  if (user.isOwner || user.permissions.includes("committees.manage")) {
    return NextResponse.json({
      allowed: true,
      email: user.email,
      name: user.fullName,
      commissionSlug: null,
      role: "owner",
    });
  }

  const email = user.email.toLowerCase();
  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip")?.trim() ||
    "";

  try {
    const sql = getSql();
    const result = await sql`
      SELECT id, email, name, commission_slug as "commissionSlug", role, allowed_ips
      FROM academy_presidents
      WHERE lower(email) = ${email}
      LIMIT 1
    `;

    if (result.length === 0) {
      return NextResponse.json({ allowed: false });
    }

    const president = result[0] as Record<string, unknown>;
    const allowedIps = Array.isArray(president.allowed_ips)
      ? president.allowed_ips.map(String)
      : [];

    if (allowedIps.length > 0 && (!ip || !allowedIps.includes(ip))) {
      return NextResponse.json({ allowed: false });
    }

    await sql`
      UPDATE academy_presidents
      SET last_ip = ${ip || null}, last_seen_at = NOW()
      WHERE id = ${String(president.id)}
    `;

    return NextResponse.json({
      allowed: true,
      email,
      name: president.name,
      commissionSlug: president.commissionSlug,
      role: president.role,
    });
  } catch (error) {
    console.error("Error checking academy access:", error);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}
