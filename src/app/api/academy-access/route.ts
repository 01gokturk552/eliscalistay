import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { neon } from "@neondatabase/serverless";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ allowed: false });
  }

  const verifiedEmail = user.emailAddresses.find(
    (email) => email.verification?.status === "verified",
  );
  if (!verifiedEmail) {
    return NextResponse.json({ allowed: false });
  }

  const email = verifiedEmail.emailAddress.toLowerCase();
  const headerList = await headers();
  const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
         headerList.get("x-real-ip")?.trim() ||
         "";

  const sql = neon(process.env.DATABASE_URL!);

  try {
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

    // Update last seen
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
    return NextResponse.json({ allowed: false });
  }
}
