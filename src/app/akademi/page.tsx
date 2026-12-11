"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SignOutButton } from "@clerk/nextjs";
import { neon } from "@neondatabase/serverless";
import type { Commission } from "@/lib/content-types";
import { useUser } from "@clerk/nextjs";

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

export default function AkademiPage() {
  const { user } = useUser();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingCommission, setEditingCommission] = useState<CommissionRecord | null>(null);
  const [editPresidentName, setEditPresidentName] = useState("");
  const [editTopics, setEditTopics] = useState("");

  useEffect(() => {
    checkAccess();
  }, [user]);

  async function checkAccess() {
    if (!user) return;

    const verifiedEmail = user.emailAddresses.find(
      (email) => email.verification?.status === "verified",
    );
    if (!verifiedEmail) {
      setError("Doğrulanmış e-posta gerekli.");
      setLoading(false);
      return;
    }

    setEmail(verifiedEmail.emailAddress.toLowerCase());
    setName([user.firstName, user.lastName].filter(Boolean).join(" ") || verifiedEmail.emailAddress.split("@")[0]);

    try {
      const response = await fetch("/api/academy-access");
      const data = await response.json();

      if (!data.allowed) {
        setError("Akademi paneline erişim izniniz yok.");
        setLoading(false);
        return;
      }

      loadCommissions();
    } catch (err) {
      setError("Erişim kontrolü başarısız.");
      setLoading(false);
    }
  }

  useEffect(() => {
    if (email && !error) {
      loadCommissions();
    }
  }, [email, error]);

  async function loadCommissions() {
    setLoading(true);
    setError("");
    try {
      const sql = neon(process.env.DATABASE_URL!);
      const result = await sql`
        SELECT
          id,
          slug,
          name,
          description,
          president_name as "presidentName",
          topics,
          sort_order as "sortOrder",
          visible,
          created_at as "createdAt",
          updated_at as "updatedAt"
        FROM commissions
        ORDER BY sort_order ASC
      `;
      setCommissions(result as CommissionRecord[]);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Komisyonlar yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }

  async function updateCommission(id: string, presidentName: string, topics: string[]) {
    setSaving(true);
    setError("");
    try {
      const sql = neon(process.env.DATABASE_URL!);
      await sql`
        UPDATE commissions
        SET president_name = ${presidentName}, topics = ${JSON.stringify(topics)}, updated_at = NOW()
        WHERE id = ${id}
      `;
      setNotice("Komisyon güncellendi.");
      await loadCommissions();
      setEditingCommission(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Komisyon güncellenemedi.");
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
              <button className="admin-nav-link is-active">Komisyonlar</button>
            </nav>
            <Link className="admin-back-link" href="/">← Siteyi görüntüle</Link>
          </aside>

          <section className="admin-content">
            <div className="admin-content-heading">
              <div>
                <p className="eyebrow">KOMİSYONLARI YÖNET</p>
                <h2>Komisyonlar</h2>
              </div>
              <button type="button" className="admin-refresh" onClick={() => void loadCommissions()}>
                Yenile ↻
              </button>
            </div>

            {error && <p className="admin-alert error" role="alert">{error}</p>}
            {notice && <p className="admin-alert success" role="status">{notice}</p>}
            {loading && <p className="admin-loading">Komisyonlar yükleniyor…</p>}

            {!loading && (
              <div className="admin-record-list">
                <h3>Komisyonlar ({commissions.length})</h3>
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
