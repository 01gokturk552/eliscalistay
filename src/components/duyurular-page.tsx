"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import {
  DEPARTMENT_ANNOUNCEMENT_CATEGORIES,
  MAIN_ANNOUNCEMENT_CATEGORIES,
  formatAnnouncementDate,
  getAnnouncementCategoryFullLabel,
  getAnnouncementCategoryLabel,
  getAnnouncementExcerpt,
  isRecentAnnouncement,
} from "@/lib/announcements";
import type { Announcement } from "@/lib/content-types";

export default function DuyurularPageClient({
  announcements,
}: {
  announcements: Announcement[];
}) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("kategori") || "genel";
  const initialId = searchParams.get("id") || "";

  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [selected, setSelected] = useState<Announcement | null>(() => {
    if (!initialId) return null;
    return announcements.find((a) => a.id === initialId) ?? null;
  });

  useEffect(() => {
    if (initialId) {
      const found = announcements.find((a) => a.id === initialId);
      if (found) setSelected(found);
    }
  }, [initialId, announcements]);

  // Strict category matching: an announcement appears only in explicitly selected categories.
  const filtered = useMemo(() => {
    return announcements
      .filter((item) => item.categories.includes(activeCategory))
      .sort((a, b) => {
        const timeA = new Date(a.publishedAt || a.createdAt).getTime() || 0;
        const timeB = new Date(b.publishedAt || b.createdAt).getTime() || 0;
        return timeB - timeA;
      });
  }, [announcements, activeCategory]);

  const countFor = (catId: string) =>
    announcements.filter((item) => item.categories.includes(catId)).length;

  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container-narrow">
          <header className="page-header">
            <span className="eyebrow">Duyurular</span>
            <h1>Güncel Duyurular</h1>
            <p className="page-lead">
              ELİS Ulusal Forum genel, akademik, delege ve departman duyuruları.
              Yalnızca yayımlanan ve seçtiğiniz kategoriye ait duyurular listelenir.
            </p>
          </header>

          <section className="duyuru-filter-section" aria-label="Duyuru kategorileri">
            <div>
              <div className="duyuru-filter-label">Genel Kategoriler</div>
              <div className="duyuru-filter-group">
                {MAIN_ANNOUNCEMENT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`duyuru-cat-btn ${activeCategory === cat.id ? "active" : ""}`}
                    onClick={() => setActiveCategory(cat.id)}
                    aria-pressed={activeCategory === cat.id}
                  >
                    {cat.label} ({countFor(cat.id)})
                  </button>
                ))}
              </div>
            </div>

            {DEPARTMENT_ANNOUNCEMENT_CATEGORIES.length > 0 && (
              <div>
                <div className="duyuru-filter-label">Departman Duyuruları</div>
                <div className="duyuru-filter-group">
                  {DEPARTMENT_ANNOUNCEMENT_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className={`duyuru-cat-btn ${activeCategory === cat.id ? "active" : ""}`}
                      onClick={() => setActiveCategory(cat.id)}
                      aria-pressed={activeCategory === cat.id}
                    >
                      {cat.shortLabel} ({countFor(cat.id)})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {filtered.length > 0 ? (
            <div className="duyuru-list">
              {filtered.map((item) => {
                const displayDate = formatAnnouncementDate(item.publishedAt || item.createdAt);
                const isNew = isRecentAnnouncement(item.publishedAt || item.createdAt);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="duyuru-card"
                    onClick={() => setSelected(item)}
                  >
                    <div className="duyuru-card-meta">
                      {displayDate && <span>{displayDate}</span>}
                      {isNew && <span className="announcement-new-badge">YENİ</span>}
                      {item.categories.map((catId) => (
                        <span key={catId} className="duyuru-card-tag">
                          {getAnnouncementCategoryLabel(catId)}
                        </span>
                      ))}
                    </div>
                    <h2>{item.title}</h2>
                    <p>{getAnnouncementExcerpt(item.summary, item.body, 220)}</p>
                    <span className="duyuru-card-read">Tamamını Oku →</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <h3>{getAnnouncementCategoryFullLabel(activeCategory)} kategorisinde duyuru bulunmuyor</h3>
              <p>Henüz yayımlanmış duyuru bulunmuyor. Yeni duyurular yayımlandığında burada görüntülenecektir.</p>
            </div>
          )}
        </div>
      </main>

      {selected && (
        <div
          className="duyuru-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="duyuru-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <article className="duyuru-modal">
            <div className="duyuru-modal-header">
              <div className="duyuru-card-meta">
                <span>{formatAnnouncementDate(selected.publishedAt || selected.createdAt)}</span>
                {isRecentAnnouncement(selected.publishedAt || selected.createdAt) && (
                  <span className="announcement-new-badge">YENİ</span>
                )}
                {selected.categories.map((catId) => (
                  <span key={catId} className="duyuru-card-tag">
                    {getAnnouncementCategoryLabel(catId)}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="duyuru-modal-close"
                aria-label="Kapat"
                onClick={() => setSelected(null)}
              >
                ×
              </button>
            </div>
            <h2 id="duyuru-modal-title">{selected.title}</h2>
            {selected.summary && (
              <p className="duyuru-modal-summary">{selected.summary}</p>
            )}
            <div className="duyuru-modal-body">{selected.body}</div>
            {selected.authorLabel && (
              <p style={{ fontSize: 12, color: "rgba(10,10,10,0.5)", margin: "8px 0 0" }}>
                Yayımlayan: {selected.authorLabel}
              </p>
            )}
          </article>
        </div>
      )}

      <SiteFooter />
    </>
  );
}
