"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

type FeedbackTab = "rate" | "suggestion";

function StarRatingRow({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description: string;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div className="rating-group">
      <div>
        <span className="rating-label">{label}</span>
        <span className="rating-sub">{description}</span>
      </div>
      <div className="star-row" role="group" aria-label={`${label} puanı`}>
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            type="button"
            className={`star-btn ${value >= num ? "filled" : ""}`}
            onClick={() => onChange(num)}
            aria-label={`${num} yıldız`}
            aria-pressed={value === num}
          >
            ★
          </button>
        ))}
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  const [tab, setTab] = useState<FeedbackTab>("rate");

  // Rating state
  const [orgRating, setOrgRating] = useState(0);
  const [committeeRating, setCommitteeRating] = useState(0);
  const [overallRating, setOverallRating] = useState(0);
  const [evaluation, setEvaluation] = useState("");

  // Suggestion & Complaint state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"suggestion" | "criticism" | "idea" | "other">("suggestion");
  const [description, setDescription] = useState("");

  // Optional identity
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    let payloadContent = "";
    let payloadType: "criticism" | "suggestion" | "idea" | "other" = category;
    let payloadRating: number | null = null;

    if (tab === "rate") {
      if (!overallRating && !orgRating && !committeeRating) {
        setError("Lütfen en az bir puanlama alanı seçin.");
        return;
      }
      const avg = [orgRating, committeeRating, overallRating].filter((v) => v > 0);
      payloadRating = overallRating || Math.round(avg.reduce((a, b) => a + b, 0) / avg.length);
      payloadType = "other";
      payloadContent = [
        `[ETKİNLİK DEĞERLENDİRMESİ]`,
        `Organizasyon: ${orgRating ? `${orgRating}/5` : "-"}`,
        `Komiteler: ${committeeRating ? `${committeeRating}/5` : "-"}`,
        `Genel Deneyim: ${overallRating ? `${overallRating}/5` : "-"}`,
        evaluation.trim() ? `\nDeğerlendirme:\n${evaluation.trim()}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    } else {
      if (title.trim().length < 3) {
        setError("Lütfen kısa bir başlık yazın.");
        return;
      }
      if (description.trim().length < 10) {
        setError("Lütfen açıklamanızı en az 10 karakter olacak şekilde yazın.");
        return;
      }
      payloadContent = `[${title.trim()}]\n${description.trim()}`;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          feedbackType: payloadType,
          content: payloadContent,
          rating: payloadRating,
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Geri bildirim gönderilemedi.");
      }

      setSuccess(true);
      setOrgRating(0);
      setCommitteeRating(0);
      setOverallRating(0);
      setEvaluation("");
      setTitle("");
      setDescription("");
      setName("");
      setEmail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main>
        <div className="app-container-narrow">
          <header className="page-header">
            <span className="eyebrow">Geri Bildirim</span>
            <h1>Feedback</h1>
            <p className="page-lead">
              Etkinliği puanlayın veya öneri ve şikâyetlerinizi iletin. Tüm geri bildirimler yalnızca organizasyon yönetimi tarafından görüntülenir.
            </p>
          </header>

          {success ? (
            <div className="empty-state" style={{ textAlign: "left", padding: "32px 28px" }}>
              <span className="tag tag-success" style={{ marginBottom: 12 }}>Gönderildi</span>
              <h2 style={{ fontSize: 20, margin: "0 0 8px" }}>Geri bildiriminiz alındı</h2>
              <p style={{ marginBottom: 20 }}>
                Görüşleriniz ELİS ULUSAL FORUM’un kalitesini artırmamız için yalnızca yönetim panelinde değerlendirilecektir.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setSuccess(false)}>
                  Yeni Geri Bildirim Gönder
                </button>
                <Link href="/" className="btn btn-secondary btn-sm">
                  Ana Sayfaya Dön
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="tab-bar" role="tablist" aria-label="Geri bildirim türü">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "rate"}
                  className={`tab-link ${tab === "rate" ? "active" : ""}`}
                  onClick={() => {
                    setTab("rate");
                    setError("");
                  }}
                >
                  Etkinliği Puanla
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "suggestion"}
                  className={`tab-link ${tab === "suggestion" ? "active" : ""}`}
                  onClick={() => {
                    setTab("suggestion");
                    setError("");
                  }}
                >
                  Öneri ve Şikâyet
                </button>
              </div>

              <form onSubmit={handleSubmit} className="form-stack">
                {tab === "rate" ? (
                  <div>
                    <StarRatingRow
                      label="Organizasyon"
                      description="Kayıt, akış, iletişim ve genel düzen."
                      value={orgRating}
                      onChange={setOrgRating}
                    />
                    <StarRatingRow
                      label="Komiteler"
                      description="Akademik içerik, moderasyon ve tartışma kalitesi."
                      value={committeeRating}
                      onChange={setCommitteeRating}
                    />
                    <StarRatingRow
                      label="Genel Deneyim"
                      description="Forumun size kattığı toplam deneyim."
                      value={overallRating}
                      onChange={setOverallRating}
                    />

                    <div className="field" style={{ marginTop: 24 }}>
                      <label htmlFor="eval-text">Etkinlik Hakkındaki Değerlendirmeniz</label>
                      <textarea
                        id="eval-text"
                        value={evaluation}
                        onChange={(e) => setEvaluation(e.target.value)}
                        rows={4}
                        maxLength={1500}
                        placeholder="Etkinlik hakkında eklemek istediğiniz notlar..."
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="form-grid-2">
                      <div className="field">
                        <label htmlFor="fb-title">Başlık</label>
                        <input
                          id="fb-title"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          maxLength={120}
                          required
                          placeholder="Kısa bir başlık"
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="fb-cat">Kategori</label>
                        <select
                          id="fb-cat"
                          value={category}
                          onChange={(e) =>
                            setCategory(e.target.value as "suggestion" | "criticism" | "idea" | "other")
                          }
                        >
                          <option value="suggestion">Öneri</option>
                          <option value="criticism">Şikâyet / Eleştiri</option>
                          <option value="idea">Yeni Fikir</option>
                          <option value="other">Diğer</option>
                        </select>
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="fb-desc">Açıklama</label>
                      <textarea
                        id="fb-desc"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={5}
                        maxLength={1800}
                        required
                        placeholder="Önerinizi veya şikâyetinizi ayrıntılı şekilde yazın..."
                      />
                    </div>
                  </>
                )}

                <div className="form-grid-2" style={{ paddingTop: 12, borderTop: "1px solid var(--border)" }}>
                  <div className="field">
                    <label htmlFor="fb-name">İsim (İsteğe bağlı)</label>
                    <input
                      id="fb-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={100}
                      placeholder="Anonim bırakabilirsiniz"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="fb-email">E-posta (İsteğe bağlı)</label>
                    <input
                      id="fb-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      maxLength={254}
                      placeholder="Dönüş isterseniz yazın"
                    />
                  </div>
                </div>

                {error && <p className="alert alert-error" role="alert">{error}</p>}

                <div>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? "Gönderiliyor..." : "Geri Bildirimi Gönder"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
