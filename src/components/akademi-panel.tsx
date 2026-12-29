"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";

type CommissionRecord = {
  id: string;
  slug: string;
  name: string;
  description: string;
  presidentName: string;
  topics: string[];
  sortOrder: number;
  visible: boolean;
  createdAt: string;
  updatedAt: string;
};

interface AkademiPanelProps {
  email: string;
  name: string;
  commissionSlug?: string | null;
  role?: string;
}

export default function AkademiPanel({ email, name }: AkademiPanelProps) {
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingCommission, setEditingCommission] = useState<CommissionRecord | null>(null);
  const [editPresidentName, setEditPresidentName] = useState("");
  const [editTopics, setEditTopics] = useState("");

  useEffect(() => {
    loadCommissions();
  }, []);

  async function loadCommissions() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/commissions", { cache: "no-store" });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || "Komiteler yüklenemedi.");
      }
      const result = (await response.json()) as CommissionRecord[];
      setCommissions(result);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Komiteler yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }

  async function updateCommission(id: string, presidentName: string, topics: string[]) {
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/commissions/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ presidentName, topics }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || "Komite güncellenemedi.");
      }
      setNotice("Komite güncellendi.");
      await loadCommissions();
      setEditingCommission(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Komite güncellenemedi.");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(commission: CommissionRecord) {
    setEditingCommission(commission);
    setEditPresidentName(commission.presidentName);
    setEditTopics(commission.topics.join("\n"));
  }

  function cancelEdit() {
    setEditingCommission(null);
    setEditPresidentName("");
    setEditTopics("");
  }

  function saveEdit() {
    if (!editingCommission) return;
    const topics = editTopics.split("\n").filter(t => t.trim());
    updateCommission(editingCommission.id, editPresidentName, topics);
  }

  return (
    <>
      <header className="admin-topbar">
        <Link className="wordmark" href="/" aria-label="ELİS ÇALIŞTAY ana sayfa">
          <Image className="brand-logo" src="/elis-calistay-logo.png" alt="ELİS ÇALIŞTAY" width={768} height={768} />
        </Link>
        <div className="admin-user">
          <span>{name || email}</span>
          <SignOutButton redirectUrl="/akademi/sign-in">
            <button type="button" className="admin-signout">Çıkış yap</button>
          </SignOutButton>
        </div>
      </header>

      <main className="admin-shell">
        <div className="admin-layout">
          <aside className="admin-sidebar">
            <p className="eyebrow">ELİS ÇALIŞTAY / AKADEMİ</p>
            <h1>Akademi<br /><span>Paneli.</span></h1>
            <nav aria-label="Yönetim bölümleri">
              <button className="admin-nav-link is-active">Komiteler</button>
            </nav>
            <Link className="admin-back-link" href="/">← Siteyi görüntüle</Link>
          </aside>

          <section className="admin-content">
            <div className="admin-content-heading">
              <div>
                <p className="eyebrow">KOMİSYONLARI YÖNET</p>
                <h2>Komiteler</h2>
              </div>
              <button type="button" className="admin-refresh" onClick={() => void loadCommissions()}>
                Yenile ↻
              </button>
            </div>

            {error && <p className="admin-alert error" role="alert">{error}</p>}
            {notice && <p className="admin-alert success" role="status">{notice}</p>}
            {loading && <p className="admin-loading">Komiteler yükleniyor…</p>}

            {!loading && (
              <div className="admin-record-list">
                <h3>Komiteler ({commissions.length})</h3>
                {commissions.length === 0 && <p>Henüz komisyon eklenmedi.</p>}
                {commissions.map((item) => (
                  <article className="admin-record" key={item.id}>
                    <div className="application-record-main">
                      <h4>{item.name}</h4>
                      <p>{item.description}</p>
                      <small>Slug: {item.slug}</small>
                      {item.topics.length > 0 && (
                        <div className="application-department-answers">
                          {item.topics.map((topic, idx) => (
                            <div key={idx}>
                              <dt>{idx + 1}. Konu</dt>
                              <dd>{topic}</dd>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="admin-record-actions">
                      <button type="button" onClick={() => startEdit(item)}>Düzenle</button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {editingCommission && (
              <div className="admin-stack" style={{ marginTop: "40px" }}>
                <form className="admin-form" onSubmit={(e) => { e.preventDefault(); saveEdit(); }}>
                  <h3>{editingCommission.name} - Düzenle</h3>
                  <label>Başkan<input value={editPresidentName} onChange={(e) => setEditPresidentName(e.target.value)} maxLength={100} /></label>
                  <label className="form-wide">
                    Konular (her satıra bir konu)
                    <textarea value={editTopics} onChange={(e) => setEditTopics(e.target.value)} rows={5} />
                  </label>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button className="button button-dark" type="submit" disabled={saving}>Kaydet <span aria-hidden="true">↗</span></button>
                    <button type="button" onClick={cancelEdit} disabled={saving}>İptal</button>
                  </div>
                </form>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
