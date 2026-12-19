"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export default function FeedbackPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [feedbackType, setFeedbackType] = useState<"criticism" | "suggestion" | "idea" | "other">("other");
  const [content, setContent] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          feedbackType,
          content,
          rating,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Geri bildirim gönderilemedi.");
      }

      setSuccess(true);
      setName("");
      setEmail("");
      setContent("");
      setRating(null);
      setFeedbackType("other");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <>
        <SiteHeader />
        <main>
          <section className="section-wrap page-hero">
            <div className="section-label">
              <span>FEEDBACK</span>
              <span>ELİS ÇALIŞTAY</span>
            </div>
            <div className="page-heading">
              <div>
                <p className="eyebrow">TEŞEKKÜRLER</p>
                <h1>
                  Geri bildiriminiz
                  <br />
                  <span>alındı.</span>
                </h1>
              </div>
              <p className="page-heading-copy">
                Düşünceleriniz bizim için çok değerli. Gelişimimize katkı
                ettiğiniz için teşekkür ederiz.
              </p>
            </div>
            <Link className="button button-dark" href="/">
              Ana sayfaya dön <span aria-hidden="true">↗</span>
            </Link>
          </section>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader />

      <main>
        <section className="section-wrap page-hero">
          <div className="section-label">
            <span>FEEDBACK</span>
            <span>ELİS ÇALIŞTAY</span>
          </div>
          <div className="page-heading">
            <div>
              <p className="eyebrow">GÖRÜŞLERİNİZİ PAYLAŞIN</p>
              <h1>
                Fikirlerinizi
                <br />
                <span>duymak istiyoruz.</span>
              </h1>
            </div>
            <p className="page-heading-copy">
              ELİS ÇALIŞTAY’ı geliştirmek için eleştirilerinizi, önerilerinizi ve
              fikirlerinizi bekliyoruz.
            </p>
          </div>

          <form className="admin-form" onSubmit={handleSubmit} style={{ maxWidth: "600px" }}>
            <label>İsim (opsiyonel)<input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} /></label>
            <label>E-posta (opsiyonel)<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} /></label>
            <label>
              Geri Bildirim Türü
              <select value={feedbackType} onChange={(e) => setFeedbackType(e.target.value as "criticism" | "suggestion" | "idea" | "other")}>
                <option value="criticism">Eleştiri</option>
                <option value="suggestion">Öneri</option>
                <option value="idea">Fikir</option>
                <option value="other">Diğer</option>
              </select>
            </label>
            <label className="form-wide">
              İçerik
              <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={6} required maxLength={2000} placeholder="Geri bildiriminizi buraya yazın..." />
            </label>
            <label>
              Puanlama (1-5, opsiyonel)
              <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRating(rating === num ? null : num)}
                    style={{
                      padding: "10px 18px",
                      border: rating === num ? "2px solid var(--accent)" : "1px solid var(--line)",
                      background: rating === num ? "var(--accent)" : "transparent",
                      color: rating === num ? "black" : "white",
                      cursor: "pointer",
                      fontWeight: "600",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </label>
            {error && <p className="admin-alert error" role="alert">{error}</p>}
            <button className="button button-dark" type="submit" disabled={submitting}>
              {submitting ? "Gönderiliyor..." : "Gönder"} <span aria-hidden="true">↗</span>
            </button>
          </form>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
