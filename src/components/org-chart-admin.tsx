"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { CommissionPresident } from "@/lib/commission-presidents";

export type EditablePersonRecord = {
  id: string;
  section: "team" | "speaker";
  name: string;
  title: string;
  bio: string;
  imageUrl: string;
  sortOrder: number;
  visible: boolean;
};

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Lütfen geçerli bir görsel dosyası seçin (JPG, PNG, WebP).");
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Görsel okunamadı."));
      el.src = objectUrl;
    });

    const targetSize = 360;
    const canvas = document.createElement("canvas");
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Görsel işlenemedi.");

    // Center-crop square
    const side = Math.min(img.width, img.height);
    const sx = (img.width - side) / 2;
    const sy = (img.height - side) / 2;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetSize, targetSize);
    ctx.drawImage(img, sx, sy, side, side, 0, 0, targetSize, targetSize);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    if (dataUrl.length > 420_000) {
      return canvas.toDataURL("image/jpeg", 0.65);
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function splitNameParts(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return {
    firstName: parts.slice(0, -1).join(" "),
    lastName: parts[parts.length - 1],
  };
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.slice(0, 1).toLocaleUpperCase("tr-TR"))
    .join("");
}

/* =========================================================
   1. MULTI-PRESIDENT EDITOR FOR COMMISSIONS (MAX 3)
   ========================================================= */
export function CommissionPresidentsEditor({
  presidents,
  onChange,
  onError,
}: {
  presidents: CommissionPresident[];
  onChange: (next: CommissionPresident[]) => void;
  onError: (msg: string) => void;
}) {
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  function addPresident() {
    if (presidents.length >= 3) {
      onError("Bir komisyona en fazla 3 başkan eklenebilir.");
      return;
    }
    onChange([
      ...presidents,
      {
        firstName: "",
        lastName: "",
        role: presidents.length === 0 ? "Komisyon Başkanı" : "Eş Başkan",
        imageUrl: "",
      },
    ]);
  }

  function updateField(index: number, field: keyof CommissionPresident, value: string) {
    const next = presidents.map((p, i) => (i === index ? { ...p, [field]: value } : p));
    onChange(next);
  }

  function removePresident(index: number) {
    onChange(presidents.filter((_, i) => i !== index));
  }

  function movePresident(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= presidents.length) return;
    const copy = [...presidents];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange(copy);
  }

  async function handleFileUpload(index: number, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadingIndex(index);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      updateField(index, "imageUrl", dataUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Fotoğraf yüklenemedi.");
    } finally {
      setUploadingIndex(null);
    }
  }

  return (
    <div className="admin-presidents-box">
      <div className="admin-presidents-header">
        <div>
          <strong>Komisyon Başkanları ({presidents.length}/3)</strong>
          <p className="admin-record-meta" style={{ margin: "2px 0 0" }}>
            Her komisyona 1, 2 veya en fazla 3 başkan atanabilir.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={addPresident}
          disabled={presidents.length >= 3}
        >
          + Başkan Ekle
        </button>
      </div>

      {presidents.length === 0 ? (
        <p className="admin-record-meta" style={{ margin: "8px 0 0" }}>
          Henüz başkan eklenmedi. Eklemek için &ldquo;+ Başkan Ekle&rdquo; butonuna tıklayın.
        </p>
      ) : (
        <div className="admin-presidents-list">
          {presidents.map((pres, index) => {
            const fullName = `${pres.firstName} ${pres.lastName}`.trim();
            return (
              <div key={`pres-${index}`} className="admin-president-row">
                <div className="admin-president-top">
                  <div className="admin-president-avatar">
                    {pres.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={pres.imageUrl} alt={fullName || "Başkan"} />
                    ) : (
                      <span>{getInitials(fullName || "B")}</span>
                    )}
                  </div>
                  <div className="admin-president-title">
                    <span>{index + 1}. Başkan</span>
                  </div>
                  <div className="admin-record-actions">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => movePresident(index, -1)}
                      disabled={index === 0}
                      title="Yukarı taşı"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => movePresident(index, 1)}
                      disabled={index === presidents.length - 1}
                      title="Aşağı taşı"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removePresident(index)}
                    >
                      Sil
                    </button>
                  </div>
                </div>

                <div className="form-grid-2">
                  <label>
                    Ad
                    <input
                      value={pres.firstName}
                      onChange={(e) => updateField(index, "firstName", e.target.value)}
                      placeholder="Örn: Ahmet"
                      required
                    />
                  </label>
                  <label>
                    Soyad
                    <input
                      value={pres.lastName}
                      onChange={(e) => updateField(index, "lastName", e.target.value)}
                      placeholder="Örn: Yılmaz"
                    />
                  </label>
                  <label>
                    Görev
                    <input
                      value={pres.role}
                      onChange={(e) => updateField(index, "role", e.target.value)}
                      placeholder="Örn: Komisyon Başkanı"
                    />
                  </label>
                  <label>
                    Fotoğraf (URL veya Yükle)
                    <div className="admin-upload-inline">
                      <input
                        value={pres.imageUrl.startsWith("data:") ? "" : pres.imageUrl}
                        onChange={(e) => updateField(index, "imageUrl", e.target.value)}
                        placeholder={
                          pres.imageUrl.startsWith("data:")
                            ? "Fotoğraf yüklendi (değiştirmek için seçin)"
                            : "https://..."
                        }
                      />
                      <label className="btn btn-secondary btn-sm admin-file-btn">
                        {uploadingIndex === index ? "..." : "Yükle"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => void handleFileUpload(index, e)}
                          hidden
                        />
                      </label>
                      {pres.imageUrl && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => updateField(index, "imageUrl", "")}
                          title="Fotoğrafı kaldır"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   2. DEDICATED "EKİP BAŞKANLARINI DÜZENLE" PANEL
   ========================================================= */
const LEADER_PRESETS = ["GK", "Genel Sekreter", "Orga Başkanı", "Komisyonlar Koordinatörü"];

export function TeamLeadersEditor({
  team,
  saving,
  requestJson,
  runAction,
  onError,
}: {
  team: EditablePersonRecord[];
  saving: boolean;
  requestJson: <T>(url: string, init?: RequestInit) => Promise<T>;
  runAction: (action: () => Promise<void>, successMessage: string) => Promise<void>;
  onError: (msg: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [title, setTitle] = useState("GK");
  const [imageUrl, setImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState<number>(team.length);
  const [visible, setVisible] = useState(true);
  const [uploading, setUploading] = useState(false);

  const sortedTeam = [...team].sort((a, b) => a.sortOrder - b.sortOrder);

  function resetForm() {
    setEditingId(null);
    setFirstName("");
    setLastName("");
    setTitle("GK");
    setImageUrl("");
    setSortOrder(team.length);
    setVisible(true);
  }

  function startEdit(person: EditablePersonRecord) {
    const parts = splitNameParts(person.name);
    setEditingId(person.id);
    setFirstName(parts.firstName);
    setLastName(parts.lastName);
    setTitle(person.title);
    setImageUrl(person.imageUrl || "");
    setSortOrder(person.sortOrder ?? 0);
    setVisible(person.visible);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setImageUrl(dataUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Fotoğraf yüklenemedi.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fullName = `${firstName} ${lastName}`.trim();
    if (fullName.length < 2) {
      onError("Lütfen geçerli bir ad ve soyad girin.");
      return;
    }

    const payload = {
      section: "team" as const,
      name: fullName,
      title: title.trim(),
      bio: "",
      imageUrl: imageUrl.trim(),
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      visible,
    };

    await runAction(async () => {
      if (editingId) {
        await requestJson(`/api/admin/people/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await requestJson("/api/admin/people", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      resetForm();
    }, editingId ? "Ekip başkanı güncellendi." : "Ekip başkanı eklendi.");
  }

  async function moveLeader(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sortedTeam.length) return;
    const current = sortedTeam[index];
    const target = sortedTeam[targetIndex];
    const currentOrder = index;
    const targetOrder = targetIndex;

    await runAction(async () => {
      await Promise.all([
        requestJson(`/api/admin/people/${current.id}`, {
          method: "PATCH",
          body: JSON.stringify({ section: "team", sortOrder: targetOrder }),
        }),
        requestJson(`/api/admin/people/${target.id}`, {
          method: "PATCH",
          body: JSON.stringify({ section: "team", sortOrder: currentOrder }),
        }),
      ]);
    }, "Sıralama güncellendi.");
  }

  async function deleteLeader(id: string) {
    await runAction(async () => {
      await requestJson(`/api/admin/people/${id}`, { method: "DELETE" });
      if (editingId === id) resetForm();
    }, "Ekip başkanı silindi.");
  }

  return (
    <div>
      <div className="admin-panel-box">
        <h2>{editingId ? "Ekip Başkanını Düzenle" : "Ekip Başkanı Ekle"}</h2>
        <p className="admin-record-meta" style={{ marginBottom: 14 }}>
          Organizasyon şemasındaki <strong>GK</strong>, <strong>Genel Sekreter</strong>,{" "}
          <strong>Orga Başkanı</strong> ve diğer ekip liderlerini buradan yönetebilirsiniz.
          Değişiklikler kaydedildiğinde doğrudan <strong>/ekip</strong> sayfasına yansır.
        </p>

        <div className="admin-preset-row">
          <span className="admin-record-meta">Hızlı görev seç:</span>
          {LEADER_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              className={`pill-btn ${title === preset ? "active" : ""}`}
              onClick={() => setTitle(preset)}
            >
              {preset}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="admin-form">
          <div className="admin-leader-preview-row">
            <div className="admin-president-avatar is-lg">
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt={`${firstName} ${lastName}`.trim() || "Önizleme"} />
              ) : (
                <span>{getInitials(`${firstName} ${lastName}` || "EK")}</span>
              )}
            </div>
            <div className="admin-upload-inline" style={{ flex: 1 }}>
              <input
                value={imageUrl.startsWith("data:") ? "" : imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder={
                  imageUrl.startsWith("data:")
                    ? "Fotoğraf yüklendi (değiştirmek için yeni dosya seçin)"
                    : "Fotoğraf URL (https://...) veya sağdan dosya yükleyin"
                }
              />
              <label className="btn btn-secondary btn-sm admin-file-btn">
                {uploading ? "Yükleniyor..." : "Fotoğraf Yükle"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleFileSelect(e)}
                  hidden
                />
              </label>
              {imageUrl && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setImageUrl("")}
                >
                  Kaldır
                </button>
              )}
            </div>
          </div>

          <div className="form-grid-2">
            <label>
              Ad
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                placeholder="Örn: Yiğit Efe"
              />
            </label>
            <label>
              Soyad
              <input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Örn: Sevir"
              />
            </label>
            <label>
              Görev / Unvan
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="GK, Genel Sekreter, Orga Başkanı..."
              />
            </label>
            <label>
              Sıra
              <input
                type="number"
                min={0}
                max={1000}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </label>
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
            />
            Ekibimiz sayfasında görünür olsun
          </label>

          <div style={{ display: "flex", gap: 8 }}>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving || uploading}>
              {editingId ? "Değişiklikleri Kaydet" : "Ekip Başkanı Ekle"}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={resetForm}>
                İptal
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="admin-panel-box">
        <h2>Kayıtlı Ekip Başkanları ({sortedTeam.length})</h2>
        {sortedTeam.length === 0 ? (
          <p className="admin-record-meta">Henüz kayıtlı ekip başkanı bulunmuyor.</p>
        ) : (
          <div className="admin-list">
            {sortedTeam.map((person, index) => (
              <div key={person.id} className="admin-record">
                <div className="admin-record-header">
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div className="admin-president-avatar">
                      {person.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={person.imageUrl} alt={person.name} />
                      ) : (
                        <span>{getInitials(person.name)}</span>
                      )}
                    </div>
                    <div>
                      <p className="admin-record-title">
                        {person.name}
                        {!person.visible && (
                          <span className="admin-record-meta" style={{ marginLeft: 8 }}>
                            (Gizli)
                          </span>
                        )}
                      </p>
                      <p className="admin-record-meta">
                        {person.title} · Sıra: {person.sortOrder}
                      </p>
                    </div>
                  </div>
                  <div className="admin-record-actions">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={index === 0 || saving}
                      onClick={() => void moveLeader(index, -1)}
                      title="Yukarı taşı"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      disabled={index === sortedTeam.length - 1 || saving}
                      onClick={() => void moveLeader(index, 1)}
                      title="Aşağı taşı"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => startEdit(person)}
                    >
                      Düzenle
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => void deleteLeader(person.id)}
                    >
                      Sil
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
