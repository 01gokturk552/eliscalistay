"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ALL_PERMISSIONS } from "@/lib/permissions";

interface RoleItem {
  id: string;
  name: string;
  color: string;
  description: string;
  position: number;
  permissions: string[];
  isSystem: boolean;
}

interface UserItem {
  id: string;
  email: string;
  fullName: string;
  isActive: boolean;
  lastLoginAt: string | null;
  roleIds: string[];
}

const COLOR_PRESETS = [
  "#38bdf8",
  "#0284c7",
  "#0ea5e9",
  "#14b8a6",
  "#34d399",
  "#6366f1",
  "#818cf8",
  "#f59e0b",
  "#f43f5e",
  "#94a3b8",
];

export default function DiscordRolesPanel() {
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"roles" | "members">("roles");
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleColor, setNewRoleColor] = useState("#0ea5e9");
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/roles", { cache: "no-store" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        notify(d.error || "Roller yüklenemedi.");
        return;
      }
      const data = await res.json();
      setRoles(data.roles || []);
      setUsers(data.users || []);
      if (!selectedRoleId && data.roles?.length) {
        setSelectedRoleId(data.roles[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || null;

  const createRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    const res = await fetch("/api/roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newRoleName.trim(),
        color: newRoleColor,
        position: 30,
        permissions: ["admin.access"],
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Rol oluşturulamadı.");
      return;
    }
    setRoles((prev) => [data.role, ...prev]);
    setSelectedRoleId(data.role.id);
    setNewRoleName("");
    notify(`"${data.role.name}" rolü oluşturuldu.`);
  };

  const updateSelectedRole = async (patch: Partial<RoleItem>) => {
    if (!selectedRole) return;
    const res = await fetch(`/api/roles/${selectedRole.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Güncellenemedi.");
      return;
    }
    setRoles((prev) => prev.map((r) => (r.id === data.role.id ? data.role : r)));
    notify("Rol ayarları kaydedildi.");
  };

  const togglePermission = (permKey: string) => {
    if (!selectedRole) return;
    const exists = selectedRole.permissions.includes(permKey);
    const next = exists
      ? selectedRole.permissions.filter((p) => p !== permKey)
      : [...selectedRole.permissions, permKey];
    updateSelectedRole({ permissions: next });
  };

  const deleteRole = async (role: RoleItem) => {
    if (role.isSystem) return;
    const res = await fetch(`/api/roles/${role.id}`, { method: "DELETE" });
    if (!res.ok) {
      notify("Rol silinemedi.");
      return;
    }
    setRoles((prev) => prev.filter((r) => r.id !== role.id));
    setSelectedRoleId(roles.find((r) => r.id !== role.id)?.id || null);
    notify(`"${role.name}" silindi.`);
  };

  const toggleUserRole = async (userId: string, roleId: string, hasRole: boolean) => {
    const res = await fetch("/api/roles/assign", {
      method: hasRole ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, roleId }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      notify(d.error || "Atama güncellenemedi.");
      return;
    }
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        return {
          ...u,
          roleIds: hasRole
            ? u.roleIds.filter((id) => id !== roleId)
            : [...u.roleIds, roleId],
        };
      }),
    );
    notify(hasRole ? "Rol kaldırıldı." : "Rol atandı.");
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #06142e 0%, #0b2247 100%)",
        color: "#f8fafc",
        padding: "28px 20px 64px",
      }}
    >
      <div style={{ maxWidth: "1180px", margin: "0 auto" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
          <div>
            <div style={{ fontSize: "11px", letterSpacing: "0.18em", textTransform: "uppercase", color: "#38bdf8", fontWeight: 700 }}>
              GENEL KOORDİNATÖR • YETKİ SİSTEMİ
            </div>
            <h1 style={{ fontSize: "28px", fontWeight: 700, margin: "4px 0 0", color: "#ffffff" }}>
              Roller ve Yetkiler (Discord Tarzı)
            </h1>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              onClick={() => setActiveTab("roles")}
              style={{
                padding: "9px 16px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 600,
                background: activeTab === "roles" ? "#0ea5e9" : "rgba(255,255,255,0.1)",
                color: "#ffffff",
                cursor: "pointer",
              }}
            >
              Roller ({roles.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("members")}
              style={{
                padding: "9px 16px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 600,
                background: activeTab === "members" ? "#0ea5e9" : "rgba(255,255,255,0.1)",
                color: "#ffffff",
                cursor: "pointer",
              }}
            >
              Üye Atama ({users.length})
            </button>
            <Link
              href="/admin"
              style={{
                padding: "9px 16px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 600,
                border: "1px solid rgba(255,255,255,0.28)",
                color: "#ffffff",
              }}
            >
              ← Admin Paneli
            </Link>
          </div>
        </div>

        {toast && (
          <div style={{ marginBottom: "16px", padding: "11px 16px", borderRadius: "10px", background: "rgba(14,165,233,0.2)", border: "1px solid rgba(56,189,248,0.45)", fontSize: "13px", color: "#e0f2fe" }}>
            {toast}
          </div>
        )}

        {loading ? (
          <div style={{ padding: "48px", textAlign: "center", color: "#94a3b8" }}>Yükleniyor...</div>
        ) : activeTab === "roles" ? (
          <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: "18px", alignItems: "start" }}>
            {/* Sol Rol Listesi */}
            <aside style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: "14px", padding: "16px" }}>
              <form onSubmit={createRole} style={{ display: "grid", gap: "8px", marginBottom: "14px" }}>
                <input
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder="Yeni rol adı..."
                  style={{ borderRadius: "8px", border: "1px solid rgba(255,255,255,0.2)", background: "#06142e", color: "#fff", padding: "8px 10px", fontSize: "13px" }}
                />
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {COLOR_PRESETS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewRoleColor(c)}
                      title={c}
                      style={{
                        width: "20px",
                        height: "20px",
                        borderRadius: "50%",
                        background: c,
                        border: newRoleColor === c ? "2px solid #fff" : "1px solid transparent",
                      }}
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  style={{ borderRadius: "8px", padding: "8px", fontSize: "12px", fontWeight: 700, background: "#0284c7", color: "#fff" }}
                >
                  + Yeni Rol Oluştur
                </button>
              </form>

              <div style={{ display: "grid", gap: "6px" }}>
                {roles.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRoleId(r.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "9px 11px",
                      borderRadius: "8px",
                      background: selectedRoleId === r.id ? "rgba(14,165,233,0.22)" : "transparent",
                      border: selectedRoleId === r.id ? "1px solid rgba(56,189,248,0.45)" : "1px solid transparent",
                      color: "#fff",
                      fontSize: "13px",
                      textAlign: "left",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: r.color }} />
                      {r.name}
                    </span>
                    <span style={{ fontSize: "11px", color: "#94a3b8" }}>#{r.position}</span>
                  </button>
                ))}
              </div>
            </aside>

            {/* Sağ İzin Düzenleyici */}
            <section style={{ background: "#ffffff", color: "#06142e", borderRadius: "14px", padding: "24px" }}>
              {selectedRole ? (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", borderBottom: "1px solid #e2e8f0", paddingBottom: "14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span style={{ width: "14px", height: "14px", borderRadius: "50%", background: selectedRole.color }} />
                      <h2 style={{ fontSize: "22px", fontWeight: 700, margin: 0 }}>{selectedRole.name}</h2>
                      {selectedRole.isSystem && (
                        <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "999px", background: "#e0f2fe", color: "#0369a1", fontWeight: 600 }}>
                          Sistem Rolü
                        </span>
                      )}
                    </div>
                    {!selectedRole.isSystem && (
                      <button
                        type="button"
                        onClick={() => deleteRole(selectedRole)}
                        style={{ padding: "6px 12px", borderRadius: "8px", fontSize: "12px", fontWeight: 600, background: "#fee2e2", color: "#991b1b" }}
                      >
                        Rolü Sil
                      </button>
                    )}
                  </div>

                  <p style={{ fontSize: "13px", color: "#475569", margin: "12px 0 18px" }}>
                    {selectedRole.description || "Bu rolün erişebileceği modül ve yönetim yetkilerini aşağıdan açıp kapatabilirsiniz."}
                  </p>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "10px" }}>
                    {ALL_PERMISSIONS.map((perm) => {
                      const enabled = selectedRole.permissions.includes(perm.key);
                      return (
                        <label
                          key={perm.key}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "12px 14px",
                            borderRadius: "10px",
                            border: enabled ? "1px solid #0284c7" : "1px solid #cbd5e1",
                            background: enabled ? "#f0f9ff" : "#f8fafc",
                            cursor: "pointer",
                            gap: "10px",
                          }}
                        >
                          <div>
                            <div style={{ fontSize: "13px", fontWeight: 600, color: "#06142e" }}>{perm.label}</div>
                            <div style={{ fontSize: "11px", color: "#64748b" }}>{perm.group}</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={enabled}
                            onChange={() => togglePermission(perm.key)}
                            style={{ width: "17px", height: "17px", accentColor: "#0284c7" }}
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div style={{ color: "#64748b", fontSize: "14px" }}>Düzenlemek için soldan bir rol seçin.</div>
              )}
            </section>
          </div>
        ) : (
          /* Üye Rol Atama Görünümü */
          <section style={{ background: "#ffffff", color: "#06142e", borderRadius: "14px", padding: "24px" }}>
            <h2 style={{ fontSize: "20px", fontWeight: 700, margin: "0 0 14px" }}>Kayıtlı Üyeler ve Roller</h2>
            {users.length === 0 ? (
              <p style={{ fontSize: "14px", color: "#64748b" }}>
                Henüz kayıtlı kullanıcı yok. <Link href="/kayit" style={{ color: "#0284c7", fontWeight: 600 }}>/kayit</Link> üzerinden ilk hesabınızı oluşturduğunuzda otomatik olarak Genel Koordinatör rolü atanır.
              </p>
            ) : (
              <div style={{ display: "grid", gap: "12px" }}>
                {users.map((u) => (
                  <div
                    key={u.id}
                    style={{
                      border: "1px solid #e2e8f0",
                      borderRadius: "12px",
                      padding: "14px 16px",
                      display: "grid",
                      gap: "10px",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "15px" }}>{u.fullName}</div>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>{u.email}</div>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {roles.map((r) => {
                        const assigned = u.roleIds.includes(r.id);
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => toggleUserRole(u.id, r.id, assigned)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              padding: "5px 10px",
                              borderRadius: "999px",
                              fontSize: "12px",
                              fontWeight: 600,
                              border: assigned ? `1px solid ${r.color}` : "1px solid #cbd5e1",
                              background: assigned ? `${r.color}22` : "#f8fafc",
                              color: assigned ? "#06142e" : "#64748b",
                              cursor: "pointer",
                            }}
                          >
                            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: r.color }} />
                            {r.name}
                            {assigned ? " ✓" : " +"}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
