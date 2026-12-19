"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  applicationDepartments,
  applicationDepartmentIds,
  type ApplicationDepartmentId,
  type PublicSiteData,
} from "@/lib/content-types";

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

const emptyApplication = (department: ApplicationDepartmentId): ApplicationForm => ({
  fullName: "",
  email: "",
  schoolOrWorkplace: "",
  department,
  departmentAnswers: {},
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

  const canSubmitApplication =
    !siteError &&
    site.settings.applicationOpen &&
    Boolean(site.settings.applicationPolicyUrl);
  const selectedDepartment = applicationDepartments[application.department];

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
  }

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (teamDepartmentIds.includes(application.department as (typeof teamDepartmentIds)[number]) && application.motivation.trim().split(/\s+/).filter(Boolean).length < 50) {
      setApplicationError("Motivasyon yanıtı en az 50 kelime olmalı.");
      return;
    }
    setSubmitting(true);
    setApplicationError("");
    setApplicationMessage("");

    try {
      let departmentAnswers = application.departmentAnswers;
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
      setApplicationMessage(trackingToken ? `Başvurun alındı. Başvuru durumunu takip etmek için bu kodu kaydet: ${trackingToken}` : "Başvurun alındı. İlgin için teşekkür ederiz.");
    } catch (error) {
      setApplicationError(
        error instanceof Error ? error.message : "Başvuru gönderilemedi.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="team-application-form" onSubmit={submitApplication}>
      <label>
        Ad soyad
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
        E-posta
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
        Hangi okulda okuyorsunuz? (Kısaltma kullanmayınız)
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
      {application.department === "DELEGASYON" && <label className="form-wide">Delegasyondaki katılımcıların ad soyadları (her satıra bir kişi)
        <textarea required minLength={2} maxLength={6000} rows={6} placeholder="Ad Soyad\nAd Soyad" value={application.departmentAnswers.participants ?? ""} onChange={event => updateDepartmentAnswer("participants", event.target.value)} />
        <small>Ödeme onaylandığında listedeki her katılımcı için ayrı QR kodu oluşturulur. Delegasyon ücreti toplam 800 TL’dir.</small>
      </label>}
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
              {field.options?.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={field.type}
              required={field.required}
              minLength={field.minLength}
              maxLength={field.maxLength}
              placeholder={field.placeholder}
              value={application.departmentAnswers[field.key] ?? ""}
              onChange={(event) =>
                updateDepartmentAnswer(field.key, event.target.value)
              }
            />
          )}
        </label>
      ))}
      <label className="form-wide">
        Ekibimize katılma motivasyonunuz nedir? (En az 50 kelime)
        <textarea
          required
          maxLength={2000}
          rows={4}
          placeholder="Lütfen en az 50 kelimeyle yanıtlayın."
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
      {!site.settings.applicationOpen && (
        <p className="application-policy-note form-wide">
          Ekip başvuruları şu anda açık değil.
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
          : `${application.department} departmanına başvur`}{" "}
        <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}
