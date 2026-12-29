import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import AkademiPanel from "@/components/akademi-panel";
import { getSessionUser } from "@/lib/custom-auth";
import { headers } from "next/headers";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

async function getAcademyAccess() {
  const user = await getSessionUser();
  if (!user) {
    return { allowed: false, status: 401 };
  }

  const email = user.email.toLowerCase();
  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip")?.trim() ||
    "";

  if (user.isOwner || user.permissions.includes("committees.manage")) {
    return {
      allowed: true,
      email,
      name: user.fullName,
      commissionSlug: null,
      role: "owner",
    };
  }

  try {
    const sql = getSql();
    const result = await sql`
      SELECT id, email, name, commission_slug as "commissionSlug", role, allowed_ips
      FROM academy_presidents
      WHERE lower(email) = ${email}
      LIMIT 1
    `;

    if (result.length === 0) {
      return { allowed: false, status: 403 };
    }

    const president = result[0] as Record<string, unknown>;
    const allowedIps = Array.isArray(president.allowed_ips)
      ? president.allowed_ips.map(String)
      : [];

    if (allowedIps.length > 0 && (!ip || !allowedIps.includes(ip))) {
      return { allowed: false, status: 403 };
    }

    await sql`
      UPDATE academy_presidents
      SET last_ip = ${ip || null}, last_seen_at = NOW()
      WHERE id = ${String(president.id)}
    `;

    return {
      allowed: true,
      email,
      name: president.name,
      commissionSlug: president.commissionSlug,
      role: president.role,
    };
  } catch (error) {
    console.error("Error checking academy access:", error);
    return { allowed: false, status: 503 };
  }
}

export default async function AkademiPage() {
  const access = await getAcademyAccess();

  if (!access.allowed && access.status === 401) {
    redirect("/giris");
  }

  if (!access.allowed) {
    return (
      <main className="admin-access-page">
        <section className="admin-access-card">
          <Link className="wordmark" href="/" aria-label="ELİS Çalıştay ana sayfa">
            <Image
              className="brand-logo"
              src="/elis-calistay-logo.png"
              alt="ELİS ÇALIŞTAY"
              width={768}
              height={768}
            />
          </Link>
          <h1>
            {access.status === 403
              ? "Bu alana erişim izniniz yok."
              : "Akademi paneli henüz yapılandırılmadı."}
          </h1>
          <p>
            {access.status === 403
              ? "Akademi erişimi için Genel Koordinatör ile iletişime geçin."
              : "Veritabanı bağlantısını kontrol edin."}
          </p>
          <Link className="button button-dark" href="/">
            Ana sayfaya dön <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </main>
    );
  }

  return (
    <AkademiPanel
      email={String(access.email)}
      name={String(access.name || access.email)}
      commissionSlug={access.commissionSlug ? String(access.commissionSlug) : null}
      role={String(access.role || "president")}
    />
  );
}
