"use client";

import { useEffect, useState, type FormEvent } from "react";
import { SignOutButton } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import QrScanner from "@/components/qr-scanner";
import ScheduleAdmin from "@/components/schedule-admin";
import LegalAdmin from "@/components/legal-admin";
import {
  DepotModule,
  MailModule,
  PrInventoryModule,
} from "@/components/panel-modules";
import {
  applicationDepartments,
  applicationDepartmentIds,
  defaultSiteSettings,
  isApplicationDepartment,
  type ApplicationDepartmentId,
  type SiteSettings,
} from "@/lib/content-types";
import { toIstanbulDateTimeInput } from "@/lib/istanbul-time";

type AnnouncementRecord = {
  id: string;
  title: string;
  body: string;
  published: boolean;
  authorLabel: string;
  createdAt: string;
};

type ApplicationRecord = {
  id: string;
  fullName: string;
  email: string;
  schoolOrWorkplace: string;
  department: ApplicationDepartmentId | null;
  departmentAnswers: Record<string, string>;
  interestArea: string;
  motivation: string;
  status: "pending" | "reviewing" | "accepted" | "rejected";
  paymentStatus: "unpaid" | "pending" | "paid" | "refunded" | "not_required";
  paymentReference: string;
  certificateNumber: string | null;
  checkedInAt: string | null;
  hasPhoto: boolean;
  createdAt: string;
};

function DelegationRosterAnswers({ applicationId, value }: { applicationId: string; value: string }) {
  let members: Array<Record<string, string>> = [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) members = parsed.filter((item): item is Record<string, string> => typeof item === "object" && item !== null);
  } catch { return null; }
  if (!members.length) return null;
  return <div className="application-department-answers"><div><dt>Delegasyon katılımcıları ({members.length})</dt><dd><ol>{members.map((member, index) => <li key={`${applicationId}-${index}`}><strong>{member.fullName}</strong><br />{[member.schoolOrWorkplace, member.grade, member.email, member.phone, member.firstCommission, member.secondCommission, member.experience].filter(Boolean).join(" · ")}</li>)}</ol></dd></div></div>;
}

type PersonRecord = {
  id: string;
  section: "team" | "speaker";
  name: string;
  title: string;
  bio: string;
  imageUrl: string;
  sortOrder: number;
  visible: boolean;
};

type SponsorRecord = {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl: string;
  sortOrder: number;
  visible: boolean;
};

type MemberRecord = {
  id: string;
  email: string;
  role: "admin" | "president" | "member";
  department: string | null;
  allowedIps: string[];
  lastIp: string | null;
  lastSeenAt: string | null;
  createdAt: string;
};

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

type FeedbackRecord = {
  id: string;
  name: string;
  email: string;
  feedbackType: string;
  content: string;
  rating: number | null;
  visible: boolean;
  createdAt: string;
};

type ApplicationData = { total: number; items: ApplicationRecord[] };
type PanelSection =
  | "settings"
  | "announcements"
  | "applications"
  | "delegates"
  | "delegations"
  | "pr-inventory"
  | "depot"
  | "mail-ik"
  | "mail-finans"
  | "qr"
  | "team"
  | "speakers"
  | "sponsors"
  | "members"
  | "commissions"
  | "feedback"
  | "program"
  | "legal";

type PanelRole = "owner" | "admin" | "president" | "member";

const allSections: { id: PanelSection; label: string }[] = [
  { id: "settings", label: "Etkinlik ayarları" },
  { id: "announcements", label: "Duyurular" },
  { id: "program", label: "Etkinlik programı" },
  { id: "legal", label: "Hukuki metin taslakları" },
  { id: "applications", label: "Ekip başvuruları" },
  { id: "delegates", label: "Delege başvuruları" },
  { id: "delegations", label: "Okul / kurum delegasyonları" },
  { id: "team", label: "Ekibimiz" },
  { id: "speakers", label: "Konuşmacılar" },
  { id: "sponsors", label: "Sponsorlar" },
  { id: "members", label: "Üyeler & IP" },
  { id: "commissions", label: "Komisyonlar" },
  { id: "feedback", label: "Feedback" },
];

function toDatetimeLocalInput(value: string) {
  return value ? toIstanbulDateTimeInput(value) : "";
}

export async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    signal: init?.signal ?? AbortSignal.timeout(20000),
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : "İşlem tamamlanamadı.";
    throw new Error(message);
  }

  return payload as T;
}

export default function AdminPanel({
  email,
  role,
  roleLabel,
  department,
  canManageContent,
  canReviewApplications,
  canPostAnnouncements,
}: {
  email: string;
  role: PanelRole;
  roleLabel: string;
  department: ApplicationDepartmentId | null;
  canManageContent: boolean;
  canReviewApplications: boolean;
  canPostAnnouncements: boolean;
}) {
  const isScoped = role === "president" || role === "member";
  const showModule = (dept: ApplicationDepartmentId) =>
    canManageContent || department === dept;
  const moduleSections: { id: PanelSection; label: string }[] = [
    ...(showModule("PR")
      ? [
          { id: "pr-inventory" as const, label: "PR Eşya Listesi" },
        ]
      : []),
    ...(showModule("SAHA")
      ? [{ id: "depot" as const, label: "Depo" }]
      : []),
    ...(department === "IK" || canManageContent
      ? [{ id: "mail-ik" as const, label: "İK Mailleri" }]
      : []),
    ...(department === "FINANS" || canManageContent
      ? [{ id: "mail-finans" as const, label: "Finans Mailleri" }]
      : []),
    ...(showModule("SAHA") || showModule("IK")
      ? [{ id: "qr" as const, label: "QR Tara" }]
      : []),
  ];
  const sections = canManageContent
    ? [
        ...allSections.filter((section) =>
          ["settings", "announcements", "applications", "delegates", "delegations"].includes(section.id),
        ),
        ...moduleSections,
        ...allSections.filter((section) =>
          ["team", "speakers", "sponsors", "members", "commissions", "feedback", "legal"].includes(section.id),
        ),
      ]
    : [
        ...allSections.filter(
          (section) =>
            section.id === "applications" ||
            (canReviewApplications && (section.id === "delegates" || section.id === "delegations")) ||
            (section.id === "announcements" && canPostAnnouncements),
        ),
        ...moduleSections,
      ];
  const [activeSection, setActiveSection] = useState<PanelSection>(
    canManageContent
      ? "settings"
      : moduleSections[0]?.id ??
          (canPostAnnouncements ? "announcements" : "applications"),
  );
  const [applicationDeadline, setApplicationDeadline] = useState("");
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [applications, setApplications] = useState<ApplicationData>({
    total: 0,
    items: [],
  });
  const [applicationDepartmentFilter, setApplicationDepartmentFilter] = useState<
    ApplicationDepartmentId | "all"
  >("all");
  const [team, setTeam] = useState<PersonRecord[]>([]);
  const [speakers, setSpeakers] = useState<PersonRecord[]>([]);
  const [sponsors, setSponsors] = useState<SponsorRecord[]>([]);
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRecord[]>([]);
  const [certificateLinks, setCertificateLinks] = useState<Record<string, string>>({});
  const [paymentReferences, setPaymentReferences] = useState<Record<string, string>>({});
  const [qrModal, setQrModal] = useState<{
    name: string;
    url: string;
    dataUrl: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadPanel() {
    setLoading(true);
    setError("");
    try {
      if (canManageContent) {
        const [
          nextSettings,
          nextAnnouncements,
          nextApplications,
          nextTeam,
          nextSpeakers,
          nextSponsors,
          nextMembers,
          nextCommissions,
          nextFeedback,
        ] = await Promise.all([
          requestJson<SiteSettings>("/api/admin/settings"),
          requestJson<AnnouncementRecord[]>("/api/admin/announcements"),
          requestJson<ApplicationData>("/api/admin/applications"),
          requestJson<PersonRecord[]>("/api/admin/people?section=team"),
          requestJson<PersonRecord[]>("/api/admin/people?section=speaker"),
          requestJson<SponsorRecord[]>("/api/admin/sponsors"),
          requestJson<MemberRecord[]>("/api/admin/members"),
          requestJson<CommissionRecord[]>("/api/admin/commissions"),
          requestJson<FeedbackRecord[]>("/api/admin/feedback"),
        ]);
        setSettings(nextSettings);
        setAnnouncements(nextAnnouncements);
        setApplications(nextApplications);
        setTeam(nextTeam);
        setSpeakers(nextSpeakers);
        setSponsors(nextSponsors);
        setMembers(nextMembers);
        setCommissions(nextCommissions);
        setFeedback(nextFeedback);
        setApplicationDeadline(
          toDatetimeLocalInput(nextSettings.applicationDeadline),
        );
      } else {
        const [nextApplications, nextAnnouncements] = await Promise.all([
          requestJson<ApplicationData>("/api/admin/applications"),
          canPostAnnouncements
            ? requestJson<AnnouncementRecord[]>("/api/admin/announcements")
            : Promise.resolve<AnnouncementRecord[]>([]),
        ]);
        setApplications(nextApplications);
        setAnnouncements(nextAnnouncements);
      }
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Panel yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        if (canManageContent) {
          const [
            nextSettings,
            nextAnnouncements,
            nextApplications,
            nextTeam,
            nextSpeakers,
            nextSponsors,
            nextMembers,
            nextCommissions,
          ] = await Promise.all([
            requestJson<SiteSettings>("/api/admin/settings"),
            requestJson<AnnouncementRecord[]>("/api/admin/announcements"),
            requestJson<ApplicationData>("/api/admin/applications"),
            requestJson<PersonRecord[]>("/api/admin/people?section=team"),
            requestJson<PersonRecord[]>("/api/admin/people?section=speaker"),
            requestJson<SponsorRecord[]>("/api/admin/sponsors"),
            requestJson<MemberRecord[]>("/api/admin/members"),
            requestJson<CommissionRecord[]>("/api/admin/commissions"),
          ]);
          if (!active) return;
          setSettings(nextSettings);
          setAnnouncements(nextAnnouncements);
          setApplications(nextApplications);
          setTeam(nextTeam);
          setSpeakers(nextSpeakers);
          setSponsors(nextSponsors);
          setMembers(nextMembers);
          setCommissions(nextCommissions);
          setApplicationDeadline(
            toDatetimeLocalInput(nextSettings.applicationDeadline),
          );
        } else {
          const [nextApplications, nextAnnouncements] = await Promise.all([
            requestJson<ApplicationData>("/api/admin/applications"),
            canPostAnnouncements
              ? requestJson<AnnouncementRecord[]>("/api/admin/announcements")
              : Promise.resolve<AnnouncementRecord[]>([]),
          ]);
          if (!active) return;
          setApplications(nextApplications);
          setAnnouncements(nextAnnouncements);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Panel yüklenemedi.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runAction(action: () => Promise<void>, successMessage: string) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await action();
      await loadPanel();
      setNotice(successMessage);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "İşlem başarısız.");
    } finally {
      setSaving(false);
    }
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextSettings = {
      eventDate: String(formData.get("eventDate") ?? ""),
      eventDurationDays: Number(formData.get("eventDurationDays") ?? 3),
      venue: String(formData.get("venue") ?? ""),
      instagramUrl: String(formData.get("instagramUrl") ?? ""),
      contactEmail: String(formData.get("contactEmail") ?? ""),
      applicationDeadline: String(formData.get("applicationDeadline") ?? ""),
      applicationOpen: formData.get("applicationOpen") === "on",
      applicationPolicyUrl: String(formData.get("applicationPolicyUrl") ?? ""),
      applicationCapacity: formData.get("applicationCapacity") ? Number(formData.get("applicationCapacity")) : null,
      participantCapacity: formData.get("participantCapacity") ? Number(formData.get("participantCapacity")) : null,
      participationFee: settings.participationFee,
      delegateFee: Number(formData.get("delegateFee") ?? 850),
      delegationFee: Number(formData.get("delegationFee") ?? 800),
      paymentDeadline: String(formData.get("paymentDeadline") ?? ""),
      includedServices: String(formData.get("includedServices") ?? ""),
      paymentMethods: String(formData.get("paymentMethods") ?? ""),
      refundPolicy: String(formData.get("refundPolicy") ?? ""),
    };

    await runAction(async () => {
      await requestJson("/api/admin/settings", {
        method: "PATCH",
        body: JSON.stringify(nextSettings),
      });
    }, "Etkinlik ayarları kaydedildi.");
  }

  async function saveAnnouncement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const content = {
      title: String(formData.get("title") ?? ""),
      body: String(formData.get("body") ?? ""),
      published: formData.get("published") === "on",
    };

    await runAction(async () => {
      await requestJson("/api/admin/announcements", {
        method: "POST",
        body: JSON.stringify(content),
      });
      form.reset();
    }, "Duyuru oluşturuldu.");
  }

  async function updateAnnouncement(item: AnnouncementRecord, patch: Partial<AnnouncementRecord>) {
    await runAction(async () => {
      await requestJson(`/api/admin/announcements/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
    }, "Duyuru güncellendi.");
  }

  async function deleteRecord(resource: string, id: string) {
    if (!window.confirm("Bu kayıt kalıcı olarak silinsin mi?")) return;
    await runAction(async () => {
      await requestJson(`/api/admin/${resource}/${id}`, { method: "DELETE" });
      if (resource === "commissions") {
        setCommissions(commissions.filter((c) => c.id !== id));
      }
      if (resource === "feedback") {
        setFeedback(feedback.filter((f) => f.id !== id));
      }
    }, "Kayıt silindi.");
  }

  async function updateApplicationStatus(id: string, status: ApplicationRecord["status"]) {
    await runAction(async () => {
      await requestJson(`/api/admin/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
    }, "Başvuru durumu güncellendi.");
  }

  async function updatePaymentStatus(id: string, paymentStatus: ApplicationRecord["paymentStatus"], paymentReference: string) {
    await runAction(async () => { await requestJson(`/api/admin/applications/${id}`, { method: "PATCH", body: JSON.stringify({ paymentStatus, paymentReference }) }); }, "Ödeme durumu kaydedildi.");
  }

  async function issueCertificate(id: string) {
    await runAction(async () => { const result = await requestJson<{certificateNumber:string}>(`/api/admin/applications/${id}/certificate`, { method: "POST" }); setCertificateLinks(current => ({ ...current, [id]: result.certificateNumber })); }, "Sertifika düzenlendi.");
  }

  async function showApplicationQr(item: ApplicationRecord) {
    const url = `${window.location.origin}/kapi/${item.id}`;
    try {
      const dataUrl = await QRCode.toDataURL(url, {
        width: 320,
        margin: 1,
        color: { dark: "#111010", light: "#ffffff" },
      });
      setQrModal({ name: item.fullName, url, dataUrl });
    } catch {
      setError("QR kodu oluşturulamadı.");
    }
  }

  async function savePerson(
    event: FormEvent<HTMLFormElement>,
    section: "team" | "speaker",
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const person = {
      section,
      name: String(values.get("name") ?? ""),
      title: String(values.get("title") ?? ""),
      bio: String(values.get("bio") ?? ""),
      imageUrl: String(values.get("imageUrl") ?? ""),
      sortOrder: Number(values.get("sortOrder") ?? 0),
      visible: values.get("visible") === "on",
    };

    await runAction(async () => {
      await requestJson("/api/admin/people", {
        method: "POST",
        body: JSON.stringify(person),
      });
      form.reset();
    }, section === "team" ? "Ekip üyesi eklendi." : "Konuşmacı eklendi.");
  }

  async function saveSponsor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const sponsor = {
      name: String(values.get("name") ?? ""),
      logoUrl: String(values.get("logoUrl") ?? ""),
      websiteUrl: String(values.get("websiteUrl") ?? ""),
      sortOrder: Number(values.get("sortOrder") ?? 0),
      visible: values.get("visible") === "on",
    };

    await runAction(async () => {
      await requestJson("/api/admin/sponsors", {
        method: "POST",
        body: JSON.stringify(sponsor),
      });
      form.reset();
    }, "Sponsor eklendi.");
  }

  async function saveMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const memberRole = String(values.get("role") ?? "member");
    const memberDepartment = String(values.get("department") ?? "");
    const allowedIps = String(values.get("allowedIps") ?? "")
      .split(/[\s,;]+/)
      .map((item) => item.trim())
      .filter(Boolean);
    const member = {
      email: String(values.get("email") ?? ""),
      role: memberRole,
      department:
        memberRole === "admin" || !memberDepartment ? null : memberDepartment,
      allowedIps,
    };

    await runAction(async () => {
      await requestJson("/api/admin/members", {
        method: "POST",
        body: JSON.stringify(member),
      });
      form.reset();
    }, "Panel üyesi eklendi.");
  }

  const records = activeSection === "team" ? team : speakers;
  const recordSection = activeSection === "team" ? "team" : "speaker";
  const effectiveDepartmentFilter = isScoped
    ? (department ?? "all")
    : applicationDepartmentFilter;
  const filteredApplications = applications.items.filter((application) => {
    if (activeSection === "delegates") return application.department === "DELEGE";
    if (activeSection === "delegations") return application.department === "DELEGASYON";
    return effectiveDepartmentFilter === "all" || application.department === effectiveDepartmentFilter;
  });

  return (
    <main className="admin-shell">
      <header className="admin-topbar">
        <Link className="wordmark" href="/" aria-label="ELİS ÇALIŞTAY ana sayfa">
          <Image className="brand-logo" src="/elis-calistay-logo.png" alt="ELİS ÇALIŞTAY" width={768} height={768} />
        </Link>
        <div className="admin-user">
          <span className="admin-role-badge">{roleLabel}</span>
          <span>{email}</span>
          <SignOutButton redirectUrl="/admin/sign-in">
            <button type="button" className="admin-signout">Çıkış yap</button>
          </SignOutButton>
        </div>
      </header>

      {qrModal && (
        <div
          className="qr-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setQrModal(null)}
        >
          <div className="qr-modal" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="qr-modal-close"
              aria-label="Kapat"
              onClick={() => setQrModal(null)}
            >
              ✕
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrModal.dataUrl} alt={`${qrModal.name} giriş QR kodu`} />
            <strong>{qrModal.name}</strong>
            <small>{qrModal.url}</small>
            <p>Katılımcı bu kodu girişte personel okutmalıdır.</p>
          </div>
        </div>
      )}

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <p className="eyebrow">ELİS ÇALIŞTAY / YÖNETİM</p>
          <h1>Kontrol<br /><span>merkezi.</span></h1>
          <nav aria-label="Yönetim bölümleri">
            {sections.map((section) => (
              <button
                type="button"
                key={section.id}
                className={activeSection === section.id ? "admin-nav-link is-active" : "admin-nav-link"}
                onClick={() => {
                  setActiveSection(section.id);
                  setError("");
                  setNotice("");
                }}
              >
                {section.label}
                {["applications", "delegates", "delegations"].includes(section.id) && (
                  <span className="admin-count">{section.id === "delegates" ? applications.items.filter(item => item.department === "DELEGE").length : section.id === "delegations" ? applications.items.filter(item => item.department === "DELEGASYON").length : applications.total}</span>
                )}
              </button>
            ))}
          </nav>
          <Link className="admin-back-link" href="/">← Siteyi görüntüle</Link>
        </aside>

        <section className="admin-content">
          <div className="admin-content-heading">
            <div>
              <p className="eyebrow">İÇERİKLERİNİ YÖNET</p>
              <h2>{sections.find((section) => section.id === activeSection)?.label}</h2>
            </div>
            <button type="button" className="admin-refresh" onClick={() => void loadPanel()}>
              Yenile ↻
            </button>
          </div>

          {error && <p className="admin-alert error" role="alert">{error}</p>}
          {notice && <p className="admin-alert success" role="status">{notice}</p>}
          {loading && <p className="admin-loading">İçerikler yükleniyor…</p>}

          {!loading && activeSection === "settings" && canManageContent && (
            <form
              key={`${settings.eventDate}|${settings.venue}|${settings.instagramUrl}|${settings.applicationPolicyUrl}|${settings.applicationOpen}`}
              className="admin-form settings-form"
              onSubmit={saveSettings}
            >
              <label>
                Çalıştay tarihi
                <input name="eventDate" required maxLength={100} defaultValue={settings.eventDate} />
              </label>
              <label>Etkinlik süresi (gün)<select name="eventDurationDays" defaultValue={settings.eventDurationDays}><option value={1}>1 gün</option><option value={2}>2 gün</option><option value={3}>3 gün</option></select></label>
              <label>
                Mekân
                <input name="venue" required maxLength={240} defaultValue={settings.venue} />
              </label>
              <label>
                Instagram profil bağlantısı
                <input name="instagramUrl" type="url" required defaultValue={settings.instagramUrl} />
              </label>
              <label>Kurumsal iletişim e-postası<input name="contactEmail" type="email" defaultValue={settings.contactEmail} /></label>
              <label>Ekip başvuru kontenjanı<input name="applicationCapacity" type="number" min={1} defaultValue={settings.applicationCapacity ?? ""} /></label>
              <label>Delege kontenjanı<input name="participantCapacity" type="number" min={1} defaultValue={settings.participantCapacity ?? ""} /></label>
              <label>Bireysel delege ücreti (TL)<input name="delegateFee" type="number" min={0} max={1000000} step={1} defaultValue={settings.delegateFee} required /></label>
              <label>Okul/kurum delegasyonu toplam ücreti (TL)<input name="delegationFee" type="number" min={0} max={1000000} step={1} defaultValue={settings.delegationFee} required /></label>
              <label>Son ödeme tarihi<input name="paymentDeadline" type="date" defaultValue={settings.paymentDeadline} /></label>
              <label>Ücrete dahil hizmetler<textarea name="includedServices" maxLength={3000} rows={3} defaultValue={settings.includedServices} /></label>
              <label>Ödeme yöntemleri<textarea name="paymentMethods" maxLength={1000} rows={2} defaultValue={settings.paymentMethods} /></label>
              <label>İade ve iptal koşulları<textarea name="refundPolicy" maxLength={3000} rows={3} defaultValue={settings.refundPolicy} /></label>
              <label>
                Son başvuru tarihi
                <input name="applicationDeadline" type="datetime-local" value={applicationDeadline} onChange={(e) => setApplicationDeadline(e.target.value)} />
              </label>
              <label>
                KVKK aydınlatma metni bağlantısı
                <input name="applicationPolicyUrl" type="url" placeholder="https://..." defaultValue={settings.applicationPolicyUrl} />
              </label>
              <label className="admin-checkbox">
                <input name="applicationOpen" type="checkbox" defaultChecked={settings.applicationOpen} />
                Ekip başvuruları açık
              </label>
              <p
                className={
                  settings.applicationPolicyUrl.trim()
                    ? "admin-form-note is-ready"
                    : "admin-form-note"
                }
              >
                {settings.applicationPolicyUrl.trim()
                  ? settings.applicationOpen
                    ? "Aydınlatma metni bağlantısı eklendi; başvuru formu gönderime açık."
                    : 'Aydınlatma metni bağlantısı eklendi; başvuruları açmak için "Ekip başvuruları açık" seçeneğini işaretleyip kaydedin.'
                  : "Aydınlatma metni bağlantısı eklenmeden başvuru formu gönderime açılmaz."}
              </p>
              <button className="button button-dark" type="submit" disabled={saving}>
                {saving ? "Kaydediliyor…" : "Ayarları kaydet"} <span aria-hidden="true">↗</span>
              </button>
            </form>
          )}

          {!loading && activeSection === "announcements" && canPostAnnouncements && (
            <div className="admin-stack">
              <form className="admin-form" onSubmit={saveAnnouncement}>
                <h3>Yeni duyuru</h3>
                <label>Başlık<input name="title" required minLength={3} maxLength={140} /></label>
                <label>İçerik<textarea name="body" required minLength={3} maxLength={3000} rows={4} /></label>
                <label className="admin-checkbox"><input name="published" type="checkbox" /> Hemen yayınla</label>
                <button className="button button-dark" type="submit" disabled={saving}>Duyuru ekle <span aria-hidden="true">↗</span></button>
              </form>
              <div className="admin-record-list">
                <h3>Mevcut duyurular ({announcements.length})</h3>
                {announcements.length === 0 && <p>Henüz duyuru eklenmedi.</p>}
                {announcements.map((item) => (
                  <article className="admin-record" key={item.id}>
                    <div><h4>{item.title}</h4><p>{item.body}</p><small>{new Date(item.createdAt).toLocaleDateString("tr-TR")}{item.authorLabel ? ` · ${item.authorLabel}` : ""}</small></div>
                    <div className="admin-record-actions">
                      <button type="button" onClick={() => void updateAnnouncement(item, { published: !item.published })}>
                        {item.published ? "Yayından kaldır" : "Yayınla"}
                      </button>
                      <button type="button" className="danger-link" onClick={() => void deleteRecord("announcements", item.id)}>Sil</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {!loading && activeSection === "program" && canManageContent && <ScheduleAdmin />}
          {!loading && activeSection === "legal" && canManageContent && <LegalAdmin />}


          {!loading && activeSection === "pr-inventory" && <PrInventoryModule />}

          {!loading && activeSection === "depot" && <DepotModule />}

          {!loading && activeSection === "mail-ik" && (
            <MailModule department="IK" canManageGoogle={canManageContent} />
          )}

          {!loading && activeSection === "mail-finans" && (
            <MailModule
              department="FINANS"
              canManageGoogle={canManageContent}
            />
          )}

          {!loading && activeSection === "qr" && <QrScanner />}

          {!loading && ["applications", "delegates", "delegations"].includes(activeSection) && (
            <div className="admin-stack">
              <div className="application-total-card">
                <span>{activeSection === "delegates" ? "BİREYSEL DELEGE BAŞVURULARI" : activeSection === "delegations" ? "OKUL / KURUM DELEGASYONLARI" : isScoped && department ? `${department} BAŞVURULARI` : "TOPLAM EKİP BAŞVURUSU"}</span>
                <strong>{activeSection === "delegates" ? applications.items.filter(item => item.department === "DELEGE").length : activeSection === "delegations" ? applications.items.filter(item => item.department === "DELEGASYON").length : applications.total}</strong>
                <small>{activeSection === "delegates" ? "Bireysel başvurular ve banka ödeme kontrolleri." : activeSection === "delegations" ? "Katılımcı listeleri, toplam delegasyon ücretleri ve ödeme kontrolleri." : isScoped ? "Yalnızca kendi departmanınızın başvuruları listelenir." : "Sayaç her yeni başvuruda otomatik artar."}</small>
              </div>
              <div className="admin-record-list">
                <div className="application-list-heading">
                  <h3>{activeSection === "delegates" ? "Delege başvuruları" : activeSection === "delegations" ? "Delegasyon başvuruları" : "Başvurular"} ({filteredApplications.length})</h3>
                  {!isScoped && activeSection === "applications" && (
                    <label>
                      Departmana göre filtrele
                      <select
                        value={applicationDepartmentFilter}
                        onChange={(event) => {
                          const value = event.target.value;
                          setApplicationDepartmentFilter(
                            value === "all"
                              ? "all"
                              : isApplicationDepartment(value)
                                ? value
                                : "all",
                          );
                        }}
                      >
                        <option value="all">Tüm departmanlar</option>
                        {applicationDepartmentIds.map((departmentId) => (
                          <option key={departmentId} value={departmentId}>
                            {departmentId} · {applicationDepartments[departmentId].name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
                {filteredApplications.length === 0 && (
                  <p>
                    {applications.items.length === 0
                      ? "Henüz ekip başvurusu yok."
                      : "Bu departmanda başvuru bulunmuyor."}
                  </p>
                )}
                {filteredApplications.map((item) => {
                  const departmentInfo = item.department
                    ? applicationDepartments[item.department]
                    : null;

                  return (
                  <article className="admin-record application-record" key={item.id}>
                    <div className="application-record-main">
                      <h4>{item.fullName}</h4>
                      <p className="application-department-label">
                        {departmentInfo
                          ? `${item.department} · ${departmentInfo.name}`
                          : `Önceki form · ${item.interestArea}`}
                        {item.hasPhoto && <span className="photo-badge"> · REFERANS FOTOĞRAF VAR</span>}
                      </p>
                      <p><a href={`mailto:${item.email}`}>{item.email}</a> · {item.schoolOrWorkplace}</p>
                      <p><strong>Motivasyon:</strong> {item.motivation}</p>
                      {item.department === "DELEGASYON" && <DelegationRosterAnswers applicationId={item.id} value={item.departmentAnswers.participants ?? ""} />}
                      {departmentInfo && (
                        <dl className="application-department-answers">
                          {departmentInfo.fields.map((field) => {
                            const answer = item.departmentAnswers[field.key];
                            if (!answer) return null;
                            return (
                              <div key={field.key}>
                                <dt>{field.label}</dt>
                                <dd>{answer}</dd>
                              </div>
                            );
                          })}
                        </dl>
                      )}
                      <small>{new Date(item.createdAt).toLocaleString("tr-TR")}</small>
                    </div>
                    <div className="application-record-side">
                      <button
                        type="button"
                        className="admin-record-action-btn"
                        onClick={() => void showApplicationQr(item)}
                      >
                        QR kod
                      </button>
                      <Link className="admin-record-action-btn" href={`/kapi/${item.id}`}>
                        Doğrula ↗
                      </Link>
                      {canManageContent && item.status === "accepted" && <>{item.certificateNumber || certificateLinks[item.id] ? <Link className="admin-record-action-btn" href={`/sertifika/${item.certificateNumber || certificateLinks[item.id]}`}>Sertifikayı aç ↗</Link> : <button type="button" className="admin-record-action-btn" disabled={!item.checkedInAt} onClick={() => void issueCertificate(item.id)}>{item.checkedInAt ? "Sertifika düzenle" : "Giriş sonrası sertifika"}</button>}</>}
                      {canReviewApplications || canManageContent ? (
                        <label className="application-status">
                          Durum
                          <select value={item.status} onChange={(event) => void updateApplicationStatus(item.id, event.target.value as ApplicationRecord["status"])}>
                            <option value="pending">Yeni</option>
                            <option value="reviewing">İnceleniyor</option>
                            <option value="accepted">Kabul</option>
                            <option value="rejected">Olumsuz</option>
                          </select>
                        </label>
                      ) : (
                        <span className="application-status-readonly">
                          {item.status === "pending" ? "Yeni" : item.status === "reviewing" ? "İnceleniyor" : item.status === "accepted" ? "Kabul" : "Olumsuz"}
                        </span>
                      )}
                      {canManageContent && <><label className="application-status">Ödeme durumu<select value={item.paymentStatus} onChange={(event) => void updatePaymentStatus(item.id, event.target.value as ApplicationRecord["paymentStatus"], paymentReferences[item.id] ?? item.paymentReference)}><option value="unpaid">Ödenmedi</option><option value="pending">Kontrol edilecek</option><option value="paid">Ödeme doğrulandı</option><option value="refunded">İade edildi</option><option value="not_required">Ücret alınmayacak</option></select></label><label className="application-status">Ödeme referansı<input value={paymentReferences[item.id] ?? item.paymentReference} maxLength={160} onChange={event => setPaymentReferences(current=>({...current,[item.id]:event.target.value}))}/><button type="button" onClick={()=>void updatePaymentStatus(item.id,item.paymentStatus,paymentReferences[item.id]??item.paymentReference)}>Referansı kaydet</button></label></>}
                    </div>
                  </article>
                  );
                })}
              </div>
            </div>
          )}

          {!loading && (activeSection === "team" || activeSection === "speakers") && canManageContent && (
            <div className="admin-stack">
              <form className="admin-form" onSubmit={(event) => savePerson(event, recordSection)}>
                <h3>{recordSection === "team" ? "Yeni ekip üyesi" : "Yeni konuşmacı"}</h3>
                <label>Ad soyad<input name="name" required minLength={2} maxLength={100} /></label>
                <label>Ünvan / görev<input name="title" required minLength={2} maxLength={120} /></label>
                <label>Kısa biyografi<textarea name="bio" maxLength={1000} rows={3} /></label>
                <label>Görsel URL<input name="imageUrl" type="url" placeholder="https://..." /></label>
                <label>Sıra<input name="sortOrder" type="number" min={0} max={1000} defaultValue={records.length} /></label>
                <label className="admin-checkbox"><input name="visible" type="checkbox" defaultChecked /> Sitede görünür</label>
                <button className="button button-dark" type="submit" disabled={saving}>{recordSection === "team" ? "Ekip üyesi ekle" : "Konuşmacı ekle"} <span aria-hidden="true">↗</span></button>
              </form>
              <div className="admin-record-list">
                <h3>Mevcut {recordSection === "team" ? "ekip üyeleri" : "konuşmacılar"} ({records.length})</h3>
                {records.length === 0 && <p>Henüz kayıt eklenmedi.</p>}
                {records.map((item) => (
                  <article className="admin-record" key={item.id}>
                    <div><h4>{item.name}</h4><p>{item.title}</p>{item.bio && <p>{item.bio}</p>}<small>{item.imageUrl || "Görsel yok"}</small>
                      <details><summary>Düzenle</summary><form className="admin-form" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); void updatePerson(item, { name: String(data.get("name")), title: String(data.get("title")), bio: String(data.get("bio")), imageUrl: String(data.get("imageUrl")) }); }}><label>Ad soyad<input name="name" defaultValue={item.name} required maxLength={100}/></label><label>Görev<input name="title" defaultValue={item.title} required maxLength={120}/></label><label>Biyografi<textarea name="bio" defaultValue={item.bio} maxLength={1000}/></label><label>Görsel URL<input name="imageUrl" defaultValue={item.imageUrl} type="url"/></label><button className="button button-dark">Kaydet</button></form></details>
                    </div>
                    <div className="admin-record-actions">
                      <button type="button" onClick={() => void updatePerson(item, { visible: !item.visible })}>{item.visible ? "Gizle" : "Göster"}</button>
                      <button type="button" className="danger-link" onClick={() => void deleteRecord("people", item.id)}>Sil</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {!loading && activeSection === "sponsors" && canManageContent && (
            <div className="admin-stack">
              <form className="admin-form" onSubmit={saveSponsor}>
                <h3>Yeni sponsor</h3>
                <label>Marka adı<input name="name" required minLength={2} maxLength={100} /></label>
                <label>Logo URL<input name="logoUrl" type="url" placeholder="https://..." /></label>
                <label>Web sitesi<input name="websiteUrl" type="url" placeholder="https://..." /></label>
                <label>Sıra<input name="sortOrder" type="number" min={0} max={1000} defaultValue={sponsors.length} /></label>
                <label className="admin-checkbox"><input name="visible" type="checkbox" defaultChecked /> Sitede görünür</label>
                <button className="button button-dark" type="submit" disabled={saving}>Sponsor ekle <span aria-hidden="true">↗</span></button>
              </form>
              <div className="admin-record-list">
                <h3>Mevcut sponsorlar ({sponsors.length})</h3>
                {sponsors.length === 0 && <p>Henüz sponsor eklenmedi.</p>}
                {sponsors.map((item) => (
                  <article className="admin-record" key={item.id}>
                    <div><h4>{item.name}</h4><p>{item.websiteUrl || "Web sitesi yok"}</p><small>{item.logoUrl || "Logo yok"}</small></div>
                    <div className="admin-record-actions">
                      <button type="button" onClick={() => void updateSponsor(item, { visible: !item.visible })}>{item.visible ? "Gizle" : "Göster"}</button>
                      <button type="button" className="danger-link" onClick={() => void deleteRecord("sponsors", item.id)}>Sil</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {!loading && activeSection === "members" && canManageContent && (
            <div className="admin-stack">
              <form className="admin-form" onSubmit={saveMember}>
                <h3>Yeni panel üyesi</h3>
                <label>E-posta<input name="email" type="email" required maxLength={254} /></label>
                <label>
                  Rol
                  <select name="role" defaultValue="member">
                    <option value="admin">Admin (tüm bölümler)</option>
                    <option value="president">Departman başkanı</option>
                    <option value="member">Departman üyesi</option>
                  </select>
                </label>
                <label>
                  Departman
                  <select name="department" defaultValue="">
                    <option value="">Seçiniz</option>
                    {applicationDepartmentIds
                      .filter((id) => id !== "DELEGE")
                      .map((departmentId) => (
                        <option key={departmentId} value={departmentId}>
                          {departmentId} · {applicationDepartments[departmentId].name}
                        </option>
                      ))}
                  </select>
                </label>
                <label className="form-wide">
                  İzin verilen IP adresleri (opsiyonel, virgül/boşluk ile ayrılmış)
                  <input name="allowedIps" placeholder="85.34.10.2, 78.190.44.1" />
                </label>
                <p className="admin-form-note">
                  IP listesi boş bırakılırsa üye her IP adresinden giriş yapabilir. IP girilirse yalnızca o adreslerden erişim verilir.
                </p>
                <button className="button button-dark" type="submit" disabled={saving}>Üye ekle <span aria-hidden="true">↗</span></button>
              </form>
              <div className="admin-record-list">
                <h3>Panel üyeleri ({members.length})</h3>
                {members.length === 0 && <p>Henüz panel üyesi eklenmedi.</p>}
                {members.map((item) => (
                  <article className="admin-record" key={item.id}>
                    <div>
                      <h4>{item.email}</h4>
                      <p>
                        {item.role === "admin" ? "Admin" : item.role === "president" ? "Başkan" : "Üye"}
                        {item.department ? ` · ${item.department}` : ""}
                      </p>
                      <small>
                        IP kısıtı: {item.allowedIps.length > 0 ? item.allowedIps.join(", ") : "Yok (her IP)"}
                        {item.lastIp ? ` · Son IP: ${item.lastIp}` : ""}
                        {item.lastSeenAt ? ` · Son görülme: ${new Date(item.lastSeenAt).toLocaleString("tr-TR")}` : ""}
                      </small>
                    </div>
                    <div className="admin-record-actions">
                      <button type="button" className="danger-link" onClick={() => void deleteRecord("members", item.id)}>Sil</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {!loading && activeSection === "commissions" && canManageContent && (
            <div className="admin-stack">
              <form className="admin-form" onSubmit={saveCommission}>
                <h3>Yeni komisyon</h3>
                <label>Slug (URL için)<input name="slug" required maxLength={50} placeholder="program" /></label>
                <label>Komisyon adı<input name="name" required maxLength={100} placeholder="Program Komisyonu" /></label>
                <label>Açıklama<textarea name="description" required maxLength={500} placeholder="Komisyonun görevi..." /></label>
                <label>Başkan<input name="presidentName" maxLength={100} placeholder="Başkan adı" /></label>
                <label className="form-wide">
                  Konular (her satıra bir konu)
                  <textarea name="topics" rows={5} placeholder="Konuşmacı davetleri&#10;Program akışı planlama&#10;..." />
                </label>
                <label>Sıra numarası<input name="sortOrder" type="number" defaultValue={commissions.length + 1} /></label>
                <label className="admin-checkbox">
                  <input name="visible" type="checkbox" defaultChecked />
                  Görünür
                </label>
                <button className="button button-dark" type="submit" disabled={saving}>Komisyon ekle <span aria-hidden="true">↗</span></button>
              </form>
              <div className="admin-record-list">
                <h3>Komisyonlar ({commissions.length})</h3>
                {commissions.length === 0 && <p>Henüz komisyon eklenmedi.</p>}
                {commissions.map((item) => (
                  <article className="admin-record" key={item.id}>
                    <div className="application-record-main">
                      <h4>{item.name}</h4>
                      <p>{item.description}</p>
                      <small>
                        Slug: {item.slug}
                        {item.presidentName ? ` · Başkan: ${item.presidentName}` : ""}
                        {item.topics.length > 0 ? ` · ${item.topics.length} konu` : ""}
                      </small>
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
                      <details className="admin-record-edit">
                        <summary>Komisyon bilgilerini düzenle</summary>
                        <form className="admin-form" onSubmit={(event) => {
                          event.preventDefault();
                          const data = new FormData(event.currentTarget);
                          const topicsText = String(data.get("topics") ?? "");
                          void updateCommission(item, {
                            name: String(data.get("name") ?? "").trim(),
                            description: String(data.get("description") ?? "").trim(),
                            presidentName: String(data.get("presidentName") ?? "").trim(),
                            topics: topicsText.split(/\r?\n/).map((topic) => topic.trim()).filter(Boolean),
                            sortOrder: Number(data.get("sortOrder")),
                          });
                        }}>
                          <label>Komisyon adı<input name="name" required maxLength={100} defaultValue={item.name} /></label>
                          <label>Açıklama<textarea name="description" required maxLength={500} defaultValue={item.description} /></label>
                          <label>Başkan<input name="presidentName" maxLength={100} defaultValue={item.presidentName} /></label>
                          <label>Konular (her satıra bir konu)<textarea name="topics" rows={4} defaultValue={item.topics.join("\n")} /></label>
                          <label>Sıralama<input name="sortOrder" type="number" min={1} max={100} defaultValue={item.sortOrder} /></label>
                          <button className="button button-dark" type="submit" disabled={saving}>Değişiklikleri kaydet</button>
                        </form>
                      </details>
                    </div>
                    <div className="admin-record-actions">
                      <button type="button" onClick={() => void updateCommission(item, { visible: !item.visible })}>{item.visible ? "Gizle" : "Göster"}</button>
                      <button type="button" className="danger-link" onClick={() => void deleteRecord("commissions", item.id)}>Sil</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {!loading && activeSection === "feedback" && canManageContent && (
            <div className="admin-record-list">
              <h3>Feedback ({feedback.length})</h3>
              {feedback.length === 0 && <p>Henüz feedback yok.</p>}
              {feedback.map((item) => (
                <article className="admin-record" key={item.id}>
                  <div className="application-record-main">
                    <h4>{item.name || "İsimsiz"}</h4>
                    <p>{item.email || "E-posta yok"}</p>
                    <small>
                      Tür: {item.feedbackType === "criticism" ? "Eleştiri" : item.feedbackType === "suggestion" ? "Öneri" : item.feedbackType === "idea" ? "Fikir" : item.feedbackType === "partnership" ? "İş birliği" : item.feedbackType === "contact" ? "İletişim" : "Diğer"}
                      {item.rating ? ` · Puan: ${item.rating}/5` : ""}
                      · {new Date(item.createdAt).toLocaleDateString("tr-TR")}
                    </small>
                    <p style={{ marginTop: "8px", fontSize: "14px", color: "#b7b1b2" }}>{item.content}</p>
                  </div>
                  <div className="admin-record-actions">
                    <button type="button" onClick={() => void updateFeedback(item, { visible: !item.visible })}>{item.visible ? "Gizle" : "Göster"}</button>
                    <button type="button" className="danger-link" onClick={() => void deleteRecord("feedback", item.id)}>Sil</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );

  async function updatePerson(item: PersonRecord, patch: Partial<PersonRecord>) {
    await runAction(async () => {
      await requestJson(`/api/admin/people/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
    }, "Kayıt güncellendi.");
  }

  async function updateSponsor(item: SponsorRecord, patch: Partial<SponsorRecord>) {
    await runAction(async () => {
      await requestJson(`/api/admin/sponsors/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
    }, "Kayıt güncellendi.");
  }

  async function updateCommission(item: CommissionRecord, patch: Partial<CommissionRecord>) {
    await runAction(async () => {
      await requestJson(`/api/admin/commissions/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
    }, "Komisyon güncellendi.");
  }

  async function updateFeedback(item: FeedbackRecord, patch: Partial<FeedbackRecord>) {
    await runAction(async () => {
      await requestJson(`/api/admin/feedback/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
    }, "Feedback güncellendi.");
  }

  async function saveCommission(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const topicsText = formData.get("topics") as string;
    const topics = topicsText ? topicsText.split("\n").filter(t => t.trim()) : [];

    await runAction(async () => {
      const newCommission = await requestJson<CommissionRecord>("/api/admin/commissions", {
        method: "POST",
        body: JSON.stringify({
          slug: formData.get("slug"),
          name: formData.get("name"),
          description: formData.get("description"),
          presidentName: formData.get("presidentName"),
          topics,
          sortOrder: Number(formData.get("sortOrder")),
          visible: formData.get("visible") === "on",
        }),
      });
      setCommissions([...commissions, newCommission]);
      form.reset();
    }, "Komisyon eklendi.");
  }
}
