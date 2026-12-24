"use client";

import { useEffect, useState, type FormEvent } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  gossipCategoryLabels,
  moderateGossipContent,
  type GossipCategory,
} from "@/lib/gossip-moderation";

type GossipItem = {
  id: string;
  category: GossipCategory;
  content: string;
  createdAt: string;
};

const categories: GossipCategory[] = ["itiraf", "ani", "dusunce", "komik", "genel"];

function formatShortDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function AnaGossipPage() {
  const [items, setItems] = useState<GossipItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<GossipCategory | "all">("all");

  const [category, setCategory] = useState<GossipCategory>("itiraf");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState(false);

  async function loadPosts() {
    try {
      const res = await fetch("/api/gossip", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { items?: GossipItem[] };
        setItems(Array.isArray(data.items) ? data.items : []);
      }
    } catch {
      // ignore quietly
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPosts();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmittedNotice(false);

    const check = moderateGossipContent(content);
    if (!check.ok) {
      setError(check.reason || "Paylaşım moderasyon filtresinden geçemedi.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/gossip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, content: content.trim(), website }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Paylaşım gönderilemedi.");
      }
      setContent("");
      setSubmittedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  }

  const visibleItems =
    filter === "all" ? items : items.filter((item) => item.category === filter);

  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container-narrow">
          <header className="page-header">
            <span className="eyebrow">Anonim Alan</span>
            <h1>AnaGossipKutusu</h1>
            <p className="page-lead">
              Etkinlik süresince anonim itiraflar, eğlenceli anılar ve düşünceler paylaşın. İsim veya kişisel bilgi tutulmaz; tüm gönderiler yayınlanmadan önce moderasyon onayından geçer.
            </p>
          </header>

          {/* Compose */}
          <section className="section-block" style={{ paddingTop: 0 }}>
            <h2 className="section-heading">Anonim Paylaşım Gönder</h2>
            <p className="section-desc">
              Hakaret, hedef gösterme ve kişisel veri (telefon, e-posta vb.) içeren gönderiler otomatik olarak engellenir.
            </p>

            <form onSubmit={handleSubmit} className="form-stack">
              <div>
                <div className="gossip-categories" role="group" aria-label="Paylaşım kategorisi">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`pill-btn ${category === cat ? "active" : ""}`}
                      onClick={() => setCategory(cat)}
                    >
                      {gossipCategoryLabels[cat]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label htmlFor="gossip-content">Mesajınız</label>
                <textarea
                  id="gossip-content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={4}
                  maxLength={600}
                  required
                  placeholder="Anonim mesajınızı buraya yazın..."
                />
                <span className="field-hint">{content.length} / 600 karakter · Gönderiminiz tamamen anonimdir.</span>
              </div>

              {/* Honeypot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                style={{ position: "absolute", left: "-9999px" }}
                aria-hidden="true"
              />

              {error && <p className="alert alert-error" role="alert">{error}</p>}
              {submittedNotice && (
                <p className="alert alert-success" role="status">
                  Paylaşımınız alındı ve admin onayına gönderildi. Onaylandıktan sonra aşağıda görünür.
                </p>
              )}

              <div>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Gönderiliyor..." : "Onaya Gönder"}
                </button>
              </div>
            </form>
          </section>

          {/* Approved Feed */}
          <section className="section-block">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <h2 className="section-heading" style={{ margin: 0 }}>Onaylanan Paylaşımlar</h2>
              <div className="gossip-categories" style={{ margin: 0 }}>
                <button
                  type="button"
                  className={`pill-btn ${filter === "all" ? "active" : ""}`}
                  onClick={() => setFilter("all")}
                >
                  Tümü
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`pill-btn ${filter === cat ? "active" : ""}`}
                    onClick={() => setFilter(cat)}
                  >
                    {gossipCategoryLabels[cat]}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <p style={{ color: "var(--muted-light)", fontSize: 14 }}>Yükleniyor...</p>
            ) : visibleItems.length === 0 ? (
              <div className="empty-state">
                <h3>Henüz onaylanmış paylaşım yok</h3>
                <p>İlk anonim mesajı yukarıdan göndererek kutuyu başlatabilirsiniz.</p>
              </div>
            ) : (
              <div className="gossip-feed">
                {visibleItems.map((item) => (
                  <article key={item.id} className="gossip-item">
                    <div className="gossip-item-top">
                      <span className="tag">
                        {gossipCategoryLabels[item.category] || "Genel Mesaj"}
                      </span>
                      <span className="gossip-date">{formatShortDate(item.createdAt)}</span>
                    </div>
                    <p className="gossip-body">{item.content}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
