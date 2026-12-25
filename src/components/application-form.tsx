"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  applicationDepartments,
  applicationDepartmentIds,
  type ApplicationDepartmentId,
  type PublicSiteData,
} from "@/lib/content-types";
import {
  getApplicationClosedMessage,
  getApplicationControlKey,
  isApplicationTypeOpen,
} from "@/lib/application-controls";

type ApplicationForm = {
  fullName: string;
  email: string;
  schoolOrWorkplace: string;
  department: ApplicationDepartmentId;
  departmentAnswers: Record<string, string>;
  motivation: string;
  privacyAccepted: boolean;
  website: string;
};

type DelegationParticipant = {
  fullName: string;
  schoolOrWorkplace: string;
  grade: string;
  email: string;
  firstCommission: string;
  secondCommission: string;
  phone: string;
  experience: string;
};

const emptyDelegationParticipant = (): DelegationParticipant => ({
  fullName: "", schoolOrWorkplace: "", grade: "", email: "",
  firstCommission: "", secondCommission: "", phone: "", experience: "",
});

const emptyApplication = (department: ApplicationDepartmentId): ApplicationForm => ({
  fullName: "",
  email: "",
  schoolOrWorkplace: "",
  department,
  departmentAnswers: department === "DELEGASYON" ? { participantCount: "5" } : {},
  motivation: "",
  privacyAccepted: false,
  website: "",
});

const teamDepartmentIds = ["SAHA", "FINANS", "PRESS", "PR", "AKADEMI"] as const;

export function formatDeadline(value: string) {
  if (!value) return "Yakında açıklanacak";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Yakında açıklanacak";
  return date.toLocaleString("tr-TR", {
    dateStyle: "long",
    timeStyle: "short",
  });
}

export function DepartmentPicker() {
  return (
    <div className="department-grid">
      {teamDepartmentIds
        .filter((departmentId) => applicationDepartmentIds.includes(departmentId))
        .map((departmentId) => {
        const department = applicationDepartments[departmentId];
        return (
          <Link
            className="department-card"
            href={`/basvuru/${departmentId}`}
            key={departmentId}
          >
            <span className="department-code">{departmentId}</span>
            <span className="department-option-copy">
              <strong>{department.name}</strong>
              <small>{department.description}</small>
            </span>
            <span className="department-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function ApplicationCheckingCard() {
  return (
    <section
      className="application-closed-card"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="application-closed-badge">Kontrol Ediliyor</span>
      <p>Başvuru durumu kontrol ediliyor…</p>
    </section>
  );
}

export function ApplicationClosedCard({ eventName }: { eventName?: string }) {
  return (
    <section className="application-closed-card" role="status" aria-live="polite">
      <span className="application-closed-badge">Başvurular Kapalı</span>
      <h3>Başvuru Dönemi Sona Erdi</h3>
      <p>{getApplicationClosedMessage(eventName)}</p>
      <div className="application-closed-actions">
        <Link href="/duyurular" className="application-closed-link primary">
          Duyuruları Görüntüle
        </Link>
        <Link href="/basvuru" className="application-closed-link">
          Başvuru Sayfasına Dön
        </Link>
      </div>
    </section>
  );
}

export function ApplicationForm({
  site,
  siteError,
  department: initialDepartment,
}: {
  site: PublicSiteData;
  siteError: string;
  department: ApplicationDepartmentId;
}) {
  const [application, setApplication] = useState<ApplicationForm>(() =>
    emptyApplication(initialDepartment),
  );
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [samplePhoto, setSamplePhoto] = useState<File | null>(null);
  const [delegationParticipants, setDelegationParticipants] = useState<DelegationParticipant[]>(() => initialDepartment === "DELEGASYON" ? Array.from({ length: 5 }, emptyDelegationParticipant) : []);

  const controlKey = getApplicationControlKey(application.department);
  const isTypeOpen = isApplicationTypeOpen(site.settings, controlKey);
  const canSubmitApplication =
    !siteError &&
    isTypeOpen &&
    Boolean(site.settings.applicationPolicyUrl);
  const selectedDepartment = applicationDepartments[application.department];
  const isIndividualDelegate = application.department === "DELEGE";
  const isDelegation = application.department === "DELEGASYON";
  const motivationMinimum = isIndividualDelegate ? 100 : isDelegation || teamDepartmentIds.includes(application.department as (typeof teamDepartmentIds)[number]) ? 50 : 20;

  function updateApplication(
    field:
      | "fullName"
      | "email"
      | "schoolOrWorkplace"
      | "motivation"
      | "website",
    value: string,
  ) {
    setApplication((current) => ({ ...current, [field]: value }));
  }

  function updatePrivacyAccepted(value: boolean) {
    setApplication((current) => ({ ...current, privacyAccepted: value }));
  }

  function updateDepartmentAnswer(field: string, value: string) {
    setApplication((current) => ({
      ...current,
      departmentAnswers: {
        ...current.departmentAnswers,
        [field]: value,
      },
    }));
    if (field === "participantCount" && isDelegation) {
      const count = Math.max(5, Math.min(20, Number(value) || 5));
      setDelegationParticipants((current) => current.length < count
        ? [...current, ...Array.from({ length: count - current.length }, emptyDelegationParticipant)]
        : current.slice(0, count));
    }
  }

  function updateDelegationParticipant(index: number, field: keyof DelegationParticipant, value: string) {
    setDelegationParticipants((current) => current.map((participant, participantIndex) => participantIndex === index ? { ...participant, [field]: value } : participant));
  }

  function syncDelegationCount(next: DelegationParticipant[]) {
    setDelegationParticipants(next);
    setApplication((current) => ({ ...current, departmentAnswers: { ...current.departmentAnswers, participantCount: String(next.length) } }));
  }

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isTypeOpen) {
      setApplicationError(getApplicationClosedMessage());
      return;
    }
    if (application.motivation.trim().split(/\s+/).filter(Boolean).length < motivationMinimum) {
      setApplicationError(`Motivasyon yanıtı en az ${motivationMinimum} kelime olmalı.`);
      return;
    }
    setSubmitting(true);
    setApplicationError("");
    setApplicationMessage("");

    try {
      let departmentAnswers = application.departmentAnswers;
      if (isDelegation) {
        departmentAnswers = { ...departmentAnswers, participantCount: String(delegationParticipants.length), participants: JSON.stringify(delegationParticipants) };
      }
      if (application.department === "PRESS" && samplePhoto) {
        const uploadBody = new FormData();
        uploadBody.set("file", samplePhoto);
        const uploadResponse = await fetch("/api/application-photo", { method: "POST", body: uploadBody });
        const uploadResult: unknown = await uploadResponse.json();
        if (!uploadResponse.ok || typeof uploadResult !== "object" || uploadResult === null || !("url" in uploadResult) || typeof uploadResult.url !== "string") {
          throw new Error("Fotoğraf yüklenemedi. JPEG, PNG veya WebP dosyası seçip yeniden deneyin.");
        }
        departmentAnswers = { ...departmentAnswers, samplePhoto: uploadResult.url };
      }

      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...application, departmentAnswers }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Başvuru gönderilemedi.";
        throw new Error(message);
      }

      const trackingToken = typeof result === "object" && result !== null && "trackingToken" in result && typeof result.trackingToken === "string" ? result.trackingToken : "";
      setApplication(emptyApplication(initialDepartment));
      setSamplePhoto(null);
      if (initialDepartment === "DELEGASYON") setDelegationParticipants(Array.from({ length: 5 }, emptyDelegationParticipant));
      setApplicationMessage(trackingToken ? `Başvurun alındı. Başvuru durumunu takip etmek için bu kodu kaydet: ${trackingToken}` : "Başvurun alındı. İlgin için teşekkür ederiz.");
    } catch (error) {
      setApplicationError(
        error instanceof Error ? error.message : "Başvuru gönderilemedi.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!isTypeOpen) {
    return <ApplicationClosedCard />;
  }

  return (
    <form className="team-application-form" onSubmit={submitApplication}>
      <label>
        <span className="field-label-text">
          {isDelegation ? "Delegasyon başkanının adı ve soyadı" : "Adınız, soyadınız?"}
          <span className="field-required" aria-hidden="true">*</span>
        </span>
        <input
          autoComplete="name"
          required
          minLength={2}
          maxLength={120}
          value={application.fullName}
          onChange={(event) => updateApplication("fullName", event.target.value)}
        />
      </label>
      <label>
        <span className="field-label-text">
          {isDelegation ? "Delegasyon başkanının e-posta adresi" : "E-posta adresiniz"}
          <span className="field-required" aria-hidden="true">*</span>
        </span>
        <input
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          value={application.email}
          onChange={(event) => updateApplication("email", event.target.value)}
        />
      </label>
      <label className="form-wide">
        <span className="field-label-text">
          {isDelegation ? "Okul / kurum adı" : "Öğrenim gördüğünüz okul? (Kısaltma kullanmayınız)"}
          <span className="field-required" aria-hidden="true">*</span>
        </span>
        <input
          required
          minLength={2}
          maxLength={160}
          value={application.schoolOrWorkplace}
          onChange={(event) =>
            updateApplication("schoolOrWorkplace", event.target.value)
          }
        />
      </label>
      {teamDepartmentIds.includes(application.department as (typeof teamDepartmentIds)[number]) && (
        <>
          <label className="form-wide">
            Telefon numaranız nedir? (05xx xxx xx xx şeklinde yazınız)
            <input type="tel" autoComplete="tel" required pattern="0[0-9]{3} ?[0-9]{3} ?[0-9]{2} ?[0-9]{2}" placeholder="05xx xxx xx xx" value={application.departmentAnswers.phone ?? ""} onChange={(event) => updateDepartmentAnswer("phone", event.target.value)} />
          </label>
          <label className="form-wide">
            Kaçıncı sınıfsınız?
            <select required value={application.departmentAnswers.grade ?? ""} onChange={(event) => updateDepartmentAnswer("grade", event.target.value)}>
              <option value="">Bir seçenek seç</option>
              {["Hazırlık", "9. Sınıf", "10. Sınıf", "11. Sınıf", "12. Sınıf"].map((grade) => <option key={grade} value={grade}>{grade}</option>)}
            </select>
          </label>
        </>
      )}
      {selectedDepartment.fields.map((field) => (
        <label className="form-wide" key={field.key}>
          {field.label}
          {field.key === "samplePhoto" ? (
            <input type="file" required accept="image/jpeg,image/png,image/webp" onChange={(event) => setSamplePhoto(event.target.files?.[0] ?? null)} />
          ) : field.type === "textarea" ? (
            <textarea
              required={field.required}
              minLength={field.minLength}
              maxLength={field.maxLength}
              rows={4}
              placeholder={field.placeholder}
              value={application.departmentAnswers[field.key] ?? ""}
              onChange={(event) =>
                updateDepartmentAnswer(field.key, event.target.value)
              }
            />
          ) : field.type === "select" ? (
            <select
              required={field.required}
              value={application.departmentAnswers[field.key] ?? ""}
              onChange={(event) =>
                updateDepartmentAnswer(field.key, event.target.value)
              }
            >
              <option value="">Bir seçenek seç</option>
              {(field.key === "firstCommission" || field.key === "secondCommission" ? site.commissions.map((commission) => commission.name) : field.options ?? []).map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={field.type}
              required={field.required}
              minLength={field.type === "number" ? undefined : field.minLength}
              maxLength={field.type === "number" ? undefined : field.maxLength}
              min={field.type === "number" ? field.min : undefined}
              max={field.type === "number" ? field.max : undefined}
              step={field.type === "number" ? 1 : undefined}
              placeholder={field.placeholder}
              value={application.departmentAnswers[field.key] ?? ""}
              onChange={(event) =>
                updateDepartmentAnswer(field.key, event.target.value)
              }
            />
          )}
        </label>
      ))}
      {isDelegation && <section className="form-wide" aria-label="Delegasyon katılımcıları">
        <h3>Katılımcı bilgileri</h3>
        <p>Her katılımcı için ayrı bilgileri girin. Ödeme tamamlandığında her biri için ayrı QR kodu hazırlanır.</p>
        <div className="delegation-members-heading"><span>{delegationParticipants.length} / 20 katılımcı</span><button type="button" className="delegation-add-button" disabled={delegationParticipants.length >= 20} onClick={() => syncDelegationCount([...delegationParticipants, emptyDelegationParticipant()])}>+ Yeni katılımcı ekle</button></div>
        {delegationParticipants.map((participant, index) => <fieldset className="form-wide delegation-member-card" key={index}>
          <legend>Katılımcı {index + 1}</legend>
          {delegationParticipants.length > 5 && <button type="button" className="delegation-remove-button" onClick={() => syncDelegationCount(delegationParticipants.filter((_, participantIndex) => participantIndex !== index))}>Katılımcıyı kaldır</button>}
          <label>Adı ve soyadı<input required minLength={2} maxLength={120} value={participant.fullName} onChange={event => updateDelegationParticipant(index, "fullName", event.target.value)} /></label>
          <label>Okul / kurum<input required minLength={2} maxLength={160} value={participant.schoolOrWorkplace} onChange={event => updateDelegationParticipant(index, "schoolOrWorkplace", event.target.value)} /></label>
          <label>Sınıf<select required value={participant.grade} onChange={event => updateDelegationParticipant(index, "grade", event.target.value)}><option value="">Seçiniz</option>{["Hazırlık", "9", "10", "11", "12", "Mezun"].map(grade => <option key={grade}>{grade}</option>)}</select></label>
          <label>E-posta<input required type="email" maxLength={254} value={participant.email} onChange={event => updateDelegationParticipant(index, "email", event.target.value)} /></label>
          <label>Telefon<input required type="tel" pattern="0[0-9]{3} ?[0-9]{3} ?[0-9]{2} ?[0-9]{2}" placeholder="05xx xxx xx xx" value={participant.phone} onChange={event => updateDelegationParticipant(index, "phone", event.target.value)} /></label>
          {["firstCommission", "secondCommission"].map((key, commissionIndex) => <label key={key}>{commissionIndex + 1}. komisyon tercihi<select required value={participant[key as keyof DelegationParticipant]} onChange={event => updateDelegationParticipant(index, key as "firstCommission" | "secondCommission", event.target.value)}><option value="">Seçiniz</option>{site.commissions.map(commission => <option key={commission.id}>{commission.name}</option>)}</select></label>)}
          <label className="form-wide">Önceki deneyimler (varsa)<textarea maxLength={1200} value={participant.experience} onChange={event => updateDelegationParticipant(index, "experience", event.target.value)} /></label>
        </fieldset>)}
      </section>}
      <label className="form-wide">
        {isIndividualDelegate ? "Motivasyon mektubunuz (minimum 100 kelime)" : isDelegation ? "Delegasyonunuzun katılım motivasyonu (minimum 50 kelime)" : `Ekibimize katılma motivasyonunuz nedir? (En az ${motivationMinimum} kelime)`}
        <textarea
          required
          maxLength={2000}
          rows={4}
          placeholder={`Lütfen en az ${motivationMinimum} kelimeyle yanıtlayın.`}
          value={application.motivation}
          onChange={(event) => updateApplication("motivation", event.target.value)}
        />
      </label>
      <label className="honeypot-field" aria-hidden="true">
        Website
        <input
          tabIndex={-1}
          autoComplete="off"
          value={application.website}
          onChange={(event) => updateApplication("website", event.target.value)}
        />
      </label>
      <label className="privacy-consent form-wide">
        <input
          type="checkbox"
          required
          checked={application.privacyAccepted}
          onChange={(event) => updatePrivacyAccepted(event.target.checked)}
          disabled={!site.settings.applicationPolicyUrl}
        />
        <span>
          Başvurumun değerlendirilmesi için bilgilerimin işlenmesini kabul
          ediyorum.{" "}
          {site.settings.applicationPolicyUrl && (
            <a
              href={site.settings.applicationPolicyUrl}
              target="_blank"
              rel="noreferrer"
            >
              Aydınlatma metnini oku
            </a>
          )}
        </span>
      </label>
      {!site.settings.applicationPolicyUrl && (
        <p className="application-policy-note form-wide">
          Başvuru formu, yönetim paneline aydınlatma metni bağlantısı
          eklendiğinde açılacaktır.
        </p>
      )}
      {siteError && (
        <p className="application-policy-note form-wide">{siteError}</p>
      )}
      {applicationMessage && (
        <p className="form-message success form-wide" role="status">
          {applicationMessage}
        </p>
      )}
      {applicationError && (
        <p className="form-message error form-wide" role="alert">
          {applicationError}
        </p>
      )}
      <button
        className="button button-dark form-wide"
        type="submit"
        disabled={!canSubmitApplication || submitting}
      >
        {submitting
          ? "Gönderiliyor…"
          : isIndividualDelegate
            ? "Delege Başvurusunu Gönder"
            : isDelegation
              ? "Delegasyon Başvurusunu Gönder"
              : `${selectedDepartment.name} Başvurusunu Gönder`}{" "}
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
