import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import AkademiPanel from "@/components/akademi-panel";
import { currentUser } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { neon } from "@neondatabase/serverless";

export const dynamic = "force-dynamic";

async function getAcademyAccess() {
  const user = await currentUser();
  if (!user) {
    return { allowed: false, status: 401 };
  }

  const verifiedEmail = user.emailAddresses.find(
    (email) => email.verification?.status === "verified",
  );
  if (!verifiedEmail) {
    return { allowed: false, status: 403 };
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
      return { allowed: false, status: 403 };
    }

    const president = result[0] as Record<string, unknown>;
    const allowedIps = Array.isArray(president.allowed_ips)
      ? president.allowed_ips.map(String)
      : [];

    if (allowedIps.length > 0 && (!ip || !allowedIps.includes(ip))) {
      return { allowed: false, status: 403 };
    }

    // Update last seen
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
    redirect("/akademi/sign-in");
  }

  if (!access.allowed) {
    return (
      <main className="admin-access-page">
        <section className="admin-access-card">
          <Link className="wordmark" href="/" aria-label="ELİS ULUSAL FORUM ana sayfa">
            <Image className="brand-logo" src="/elis-ulusal-forum-logo.png" alt="ELİS ULUSAL FORUM" width={768} height={768} />
          </Link>
          <h1>{access.status === 403 ? "Bu alana erişim izniniz yok." : "Akademi paneli henüz yapılandırılmadı."}</h1>
          <p>
            {access.status === 403
              ? "Akademi erişimi için yetkili kişi ile iletişime geçin."
              : "Vercel ortam değişkenlerinde Clerk anahtarlarını ayarlayın."}
          </p>
          <Link className="button button-dark" href="/">Ana sayfaya dön <span aria-hidden="true">↗</span></Link>
        </section>
      </main>
    );
  }

  return (
    <AkademiPanel
      email={access.email || ""}
      name={String(access.name || "")}
    />
  );
}
