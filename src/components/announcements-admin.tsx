"use client";

import { useState, type FormEvent } from "react";
import {
  DEPARTMENT_ANNOUNCEMENT_CATEGORIES,
  MAIN_ANNOUNCEMENT_CATEGORIES,
  formatAnnouncementDate,
  getAnnouncementCategoryLabel,
  parseAnnouncementCategories,
  toDatetimeLocalValue,
} from "@/lib/announcements";

export type AdminAnnouncementRecord = {
  id: string;
  title: string;
  summary?: string;
  body: string;
  categories?: string[];
  published: boolean;
  publishedAt?: string;
  authorLabel?: string;
  createdAt: string;
};

async function callApi<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) throw new Error(data.error || "İşlem tamamlanamadı.");
  return data;
}

export default function AnnouncementsAdmin({
  announcements,
  onReload,
}: {
  announcements: AdminAnnouncementRecord[];
  onReload: () => Promise<void>;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [publishedAt, setPublishedAt] = useState(() => toDatetimeLocalValue());
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["genel"]);
  const [published, setPublished] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSummary("");
    setBody("");
    setPublishedAt(toDatetimeLocalValue());
    setSelectedCategories(["genel"]);
    setPublished(true);
  }

  function startEdit(item: AdminAnnouncementRecord) {
    setEditingId(item.id);
    setTitle(item.title);
    setSummary(item.summary ?? "");
    setBody(item.body);
    setPublishedAt(toDatetimeLocalValue(item.publishedAt || item.createdAt));
    setSelectedCategories(parseAnnouncementCategories(item.categories));
    setPublished(Boolean(item.published));
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleCategory(catId: string) {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedCategories.length === 0) {
      setError("En az bir kategori seçmelisiniz.");
      return;
    }
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const payload = {
        title: title.trim(),
        summary: summary.trim(),
        body: body.trim(),
        categories: selectedCategories,
        publishedAt: publishedAt ? new Date(publishedAt).toISOString() : new Date().toISOString(),
        published,
      };
      if (editingId) {
        await callApi(`/api/admin/announcements/${editingId}`, "PATCH", payload);
        setMessage("Duyuru güncellendi.");
      } else {
        await callApi("/api/admin/announcements", "POST", payload);
        setMessage(published ? "Duyuru yayımlandı." : "Duyuru taslak olarak kaydedildi.");
      }
      resetForm();
      await onReload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kayıt kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(item: AdminAnnouncementRecord) {
    setError("");
    setMessage("");
    try {
      await callApi(`/api/admin/announcements/${item.id}`, "PATCH", {
        published: !item.published,
      });
      setMessage(item.published ? "Duyuru yayından kaldırıldı." : "Duyuru yayımlandı.");
      await onReload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Durum güncellenemedi.");
    }
  }

  async function remove(id: string) {
    if (!confirm("Bu duyuruyu silmek istediğinize emin misiniz?")) return;
    setError("");
    setMessage("");
    try {
      await callApi(`/api/admin/announcements/${id}`, "DELETE");
      if (editingId === id) resetForm();
      setMessage("Duyuru silindi.");
      await onReload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Duyuru silinemedi.");
    }
  }

  const visibleList = [...announcements]
    .filter((item) => {
      if (statusFilter === "published") return item.published;
      if (statusFilter === "draft") return !item.published;
      return true;
    })
    .sort((a, b) => {
      const tA = new Date(a.publishedAt || a.createdAt).getTime() || 0;
      const tB = new Date(b.publishedAt || b.createdAt).getTime() || 0;
      return tB - tA;
    });

  return (
    <div className="admin-stack">
      <div className="admin-panel-box">
        <h2>{editingId ? "Duyuruyu Düzenle" : "Yeni Duyuru Oluştur"}</h2>
        {message && (
          <p role="status" className="admin-alert success" style={{ marginBottom: 12 }}>
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="admin-alert error" style={{ marginBottom: 12 }}>
            {error}
          </p>
        )}
        <form className="admin-form" onSubmit={handleSubmit}>
          <label>
            Duyuru Başlığı
            <input
              required
              minLength={3}
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn: 2027 Delege Başvuruları Açıldı"
            />
          </label>
          <label>
            Kısa Açıklama
            <input
              maxLength={400}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Ana sayfa ve liste kartlarında gösterilecek kısa özet"
            />
          </label>
          <label>
            Duyuru İçeriği
            <textarea
              required
              minLength={3}
              maxLength={4000}
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Duyurunun tam metnini yazın..."
            />
          </label>
          <label>
            Yayımlanma Tarihi
            <input
              type="datetime-local"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
            />
          </label>

          <div>
            <span style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>
              Kategoriler (Birden fazla seçebilirsiniz)
            </span>
            <p style={{ fontSize: 12, color: "rgba(10,10,10,0.58)", margin: "0 0 8px" }}>
              Duyuru yalnızca seçtiğiniz kategorilerde görünür. Ana sayfada ve Genel sekmesinde görünmesi için &quot;Genel Duyurular&quot; seçeneğini işaretleyin.
            </p>
            <div className="admin-cat-group">
              <span className="admin-cat-group-title">Ana Kategoriler</span>
              <div className="admin-cat-pills">
                {MAIN_ANNOUNCEMENT_CATEGORIES.map((cat) => {
                  const checked = selectedCategories.includes(cat.id);
                  return (
                    <label
                      key={cat.id}
                      className={`admin-cat-pill ${checked ? "selected" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(cat.id)}
                      />
                      {cat.label}
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="admin-cat-group" style={{ marginTop: 10 }}>
              <span className="admin-cat-group-title">Departman Kategorileri</span>
              <div className="admin-cat-pills">
                {DEPARTMENT_ANNOUNCEMENT_CATEGORIES.map((cat) => {
                  const checked = selectedCategories.includes(cat.id);
                  return (
                    <label
                      key={cat.id}
                      className={`admin-cat-pill ${checked ? "selected" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(cat.id)}
                      />
                      {cat.shortLabel}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <label className="checkbox-row" style={{ marginTop: 6 }}>
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            {published ? "Yayımlandı (Ziyaretçilere açık)" : "Taslak (Sadece admin panelinde görünür)"}
          </label>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? "Kaydediliyor..." : editingId ? "Değişiklikleri Kaydet" : "Duyuruyu Kaydet"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={resetForm}
              >
                Vazgeç
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="admin-panel-box">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
          <h2 style={{ margin: 0 }}>Mevcut Duyurular ({visibleList.length})</h2>
          <div className="admin-subtabs" style={{ margin: 0 }}>
            <button type="button" className={`pill-btn ${statusFilter === "all" ? "active" : ""}`} onClick={() => setStatusFilter("all")}>
              Tümü ({announcements.length})
            </button>
            <button type="button" className={`pill-btn ${statusFilter === "published" ? "active" : ""}`} onClick={() => setStatusFilter("published")}>
              Yayımlandı ({announcements.filter((a) => a.published).length})
            </button>
            <button type="button" className={`pill-btn ${statusFilter === "draft" ? "active" : ""}`} onClick={() => setStatusFilter("draft")}>
              Taslak ({announcements.filter((a) => !a.published).length})
            </button>
          </div>
        </div>

        {visibleList.length === 0 ? (
          <p style={{ fontSize: 13, color: "rgba(10,10,10,0.56)", margin: 0 }}>
            Bu filtrede kayıtlı duyuru bulunmuyor.
          </p>
        ) : (
          <div className="admin-list">
            {visibleList.map((item) => {
              const cats = parseAnnouncementCategories(item.categories);
              return (
                <div key={item.id} className="admin-record">
                  <div className="admin-record-header">
                    <div>
                      <p className="admin-record-title">{item.title}</p>
                      <p className="admin-record-meta">
                        {item.published ? "Yayımlandı" : "Taslak"} · {formatAnnouncementDate(item.publishedAt || item.createdAt)}
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 }}>
                        {cats.map((catId) => (
                          <span key={catId} className="duyuru-card-tag">
                            {getAnnouncementCategoryLabel(catId)}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="admin-record-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => startEdit(item)}
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => void togglePublish(item)}
                      >
                        {item.published ? "Yayından Kaldır" : "Yayımla"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => void remove(item.id)}
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                  {item.summary && (
                    <p style={{ fontSize: 12.5, fontWeight: 500, color: "rgba(10,10,10,0.72)", margin: "6px 0 4px" }}>
                      {item.summary}
                    </p>
                  )}
                  <p style={{ fontSize: 13, margin: 0, color: "rgba(10,10,10,0.68)" }}>{item.body}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
