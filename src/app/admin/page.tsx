import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import AdminPanel from "@/components/admin-panel";
import { getPanelAccess } from "@/lib/admin-auth";
import { isVennyConfigured } from "@/lib/venny-auth";

export const dynamic = "force-dynamic";

const roleLabels: Record<string, string> = {
  owner: "Genel Koordinatör",
  admin: "Yönetici",
  president: "Departman Başkanı",
  member: "Departman Üyesi",
};

export default async function AdminPage() {
  const access = await getPanelAccess();

  if (!access.ok && access.status === 401) {
    redirect("/giris");
  }

  if (!access.ok) {
    return (
      <main className="admin-access-page">
        <section className="admin-access-card">
          <Link className="wordmark" href="/" aria-label="ELİS Çalıştay ana sayfa">
            <Image className="brand-logo" src="/elis-calistay-logo.png" alt="ELİS" width={768} height={768} />
          </Link>
          <h1>{access.status === 403 ? "Bu alana erişim izniniz yok." : "Yönetim paneli hazır değil."}</h1>
          <p>
            {access.status === 403
              ? "Yönetici erişimi için Genel Koordinatör ile iletişime geçin."
              : "Önce kendi giriş sisteminizden oturum açın."}
          </p>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link className="button button-dark" href="/giris">Giriş Yap</Link>
            <Link className="button" href="/">Ana Sayfaya Dön</Link>
          </div>
        </section>
      </main>
    );
  }

  const vennyReady = isVennyConfigured();

  return (
    <div>
      {/* Üst profesyonel kontrol şeridi: Discord tarzı roller & Venny Studio durumu */}
      <div
        style={{
          background: "#06142e",
          color: "#f8fafc",
          borderBottom: "1px solid rgba(56, 189, 248, 0.25)",
          padding: "10px 20px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          fontSize: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <strong style={{ color: "#38bdf8", letterSpacing: "0.08em" }}>ELİS YÖNETİM</strong>
          <span style={{ opacity: 0.4 }}>|</span>
          <span>{access.name} ({roleLabels[access.role] || access.role})</span>
          {access.customRoles.map((r) => (
            <span
              key={r.id}
              style={{
                padding: "2px 9px",
                borderRadius: "999px",
                border: `1px solid ${r.color}`,
                background: `${r.color}22`,
                color: "#fff",
                fontWeight: 600,
              }}
            >
              {r.name}
            </span>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span
            style={{
              padding: "3px 9px",
              borderRadius: "999px",
              background: vennyReady ? "rgba(16,185,129,0.2)" : "rgba(148,163,184,0.18)",
              color: vennyReady ? "#6ee7b7" : "#cbd5e1",
              fontWeight: 600,
            }}
          >
            Venny Studio: {vennyReady ? "Bağlantıya Hazır (API Aktif)" : "API Bekleniyor"}
          </span>
          {(access.role === "owner" || access.canManageRoles) && (
            <Link
              href="/admin/roller"
              style={{
                padding: "5px 12px",
                borderRadius: "8px",
                background: "#0284c7",
                color: "#fff",
                fontWeight: 600,
              }}
            >
              Roller & Yetkiler
            </Link>
          )}
        </div>
      </div>

      <AdminPanel
        email={access.email}
        role={access.role}
        roleLabel={roleLabels[access.role]}
        department={access.department}
        canManageContent={access.canManageContent}
        canReviewApplications={access.canReviewApplications}
        canPostAnnouncements={access.canPostAnnouncements}
      />
    </div>
  );
}
