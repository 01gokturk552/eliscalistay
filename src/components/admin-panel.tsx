"use client";

import { useEffect, useState, type FormEvent } from "react";
import { SignOutButton } from "@/components/sign-out-button";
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
import { gossipCategoryLabels, type GossipCategory } from "@/lib/gossip-moderation";
import { CommissionPresidentsEditor, TeamLeadersEditor } from "@/components/org-chart-admin";
import AnnouncementsAdmin from "@/components/announcements-admin";
import ApplicationControlsAdmin from "@/components/application-controls-admin";
import { formatCommissionPresidentNames, parseCommissionPresidents, type CommissionPresident } from "@/lib/commission-presidents";

type AnnouncementRecord = {
  id: string;
  title: string;
  summary?: string;
  body: string;
  categories?: string[];
  published: boolean;
  publishedAt?: string;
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
  presidents?: CommissionPresident[];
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

type GossipRecord = {
  id: string;
  category: GossipCategory;
  content: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
};

type ApplicationData = { total: number; items: ApplicationRecord[] };

type AdminTab =
  | "overview"
  | "applications"
  | "announcements"
  | "feedback"
  | "gossip"
  | "commissions"
  | "program"
  | "team"
  | "content"
  | "settings";

type PanelRole = "owner" | "admin" | "president" | "member";

function DelegationRosterAnswers({
  applicationId,
  value,
}: {
  applicationId: string;
  value: string;
}) {
  let members: Array<Record<string, string>> = [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) {
      members = parsed.filter(
        (item): item is Record<string, string> =>
          typeof item === "object" && item !== null,
      );
    }
  } catch {
    return null;
  }
  if (!members.length) return null;
  return (
    <div className="application-department-answers">
      <div>
        <dt>Delegasyon katılımcıları ({members.length})</dt>
        <dd>
          <ol style={{ margin: "6px 0 0", paddingLeft: 18 }}>
            {members.map((member, index) => (
              <li key={`${applicationId}-${index}`} style={{ marginBottom: 4 }}>
                <strong>{member.fullName}</strong>
                <br />
                {[
                  member.schoolOrWorkplace,
                  member.grade,
                  member.email,
                  member.phone,
                  member.firstCommission,
                  member.secondCommission,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </li>
            ))}
          </ol>
        </dd>
      </div>
    </div>
  );
}

function toDatetimeLocalInput(value: string) {
  return value ? toIstanbulDateTimeInput(value) : "";
}

function formatDate(iso: string) {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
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

const statusLabels: Record<ApplicationRecord["status"], string> = {
  pending: "Bekliyor",
  reviewing: "İnceleniyor",
  accepted: "Kabul Edildi",
  rejected: "Reddedildi",
};

const feedbackTypeLabels: Record<string, string> = {
  criticism: "Şikâyet / Eleştiri",
  suggestion: "Öneri",
  idea: "Fikir",
  other: "Değerlendirme",
  contact: "İletişim Formu",
  partnership: "İş Birliği",
};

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

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [customizeMode, setCustomizeMode] = useState(false);
  const DEFAULT_MENU_ORDER: AdminTab[] = [
    "overview",
    "applications",
    "announcements",
    "feedback",
    "gossip",
    "commissions",
    "program",
    "team",
    "content",
    "settings",
  ];
  const DEFAULT_WIDGET_ORDER = ["kpis", "quickActions", "activity", "rolesCard"] as const;
  type DashboardWidgetId = (typeof DEFAULT_WIDGET_ORDER)[number];
  type AccentThemeId = "sea" | "navy" | "sky" | "teal";

  const [menuOrder, setMenuOrder] = useState<AdminTab[]>(DEFAULT_MENU_ORDER);
  const [pinnedTabs, setPinnedTabs] = useState<AdminTab[]>(["applications", "announcements", "commissions"]);
  const [widgetOrder, setWidgetOrder] = useState<DashboardWidgetId[]>([...DEFAULT_WIDGET_ORDER]);
  const [hiddenWidgets, setHiddenWidgets] = useState<DashboardWidgetId[]>([]);
  const [accentTheme, setAccentTheme] = useState<AccentThemeId>("sea");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("elis_admin_studio_prefs_v1");
      if (!saved) return;
      const parsed = JSON.parse(saved) as Partial<{
        menuOrder: AdminTab[];
        pinnedTabs: AdminTab[];
        widgetOrder: DashboardWidgetId[];
        hiddenWidgets: DashboardWidgetId[];
        accentTheme: AccentThemeId;
      }>;
      if (Array.isArray(parsed.menuOrder) && parsed.menuOrder.length) setMenuOrder(parsed.menuOrder);
      if (Array.isArray(parsed.pinnedTabs)) setPinnedTabs(parsed.pinnedTabs);
      if (Array.isArray(parsed.widgetOrder) && parsed.widgetOrder.length) setWidgetOrder(parsed.widgetOrder);
      if (Array.isArray(parsed.hiddenWidgets)) setHiddenWidgets(parsed.hiddenWidgets);
      if (parsed.accentTheme) setAccentTheme(parsed.accentTheme);
    } catch {
      // Varsayılan düzenle devam et
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "elis_admin_studio_prefs_v1",
        JSON.stringify({ menuOrder, pinnedTabs, widgetOrder, hiddenWidgets, accentTheme }),
      );
    } catch {
      // localStorage erişilemiyorsa sessizce geç
    }
  }, [menuOrder, pinnedTabs, widgetOrder, hiddenWidgets, accentTheme]);

  function moveMenuTab(tabId: AdminTab, dir: -1 | 1) {
    setMenuOrder((prev) => {
      const full = [...prev, ...DEFAULT_MENU_ORDER.filter((t) => !prev.includes(t))];
      const idx = full.indexOf(tabId);
      const next = idx + dir;
      if (idx === -1 || next < 0 || next >= full.length) return full;
      const copy = [...full];
      [copy[idx], copy[next]] = [copy[next], copy[idx]];
      return copy;
    });
  }

  function togglePinTab(tabId: AdminTab) {
    setPinnedTabs((prev) =>
      prev.includes(tabId) ? prev.filter((id) => id !== tabId) : [...prev, tabId],
    );
  }

  function moveWidget(widgetId: DashboardWidgetId, dir: -1 | 1) {
    setWidgetOrder((prev) => {
      const idx = prev.indexOf(widgetId);
      const next = idx + dir;
      if (idx === -1 || next < 0 || next >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[next]] = [copy[next], copy[idx]];
      return copy;
    });
  }

  function toggleWidgetVisibility(widgetId: DashboardWidgetId) {
    setHiddenWidgets((prev) =>
      prev.includes(widgetId) ? prev.filter((id) => id !== widgetId) : [...prev, widgetId],
    );
  }

  function resetAdminStudioPrefs() {
    setMenuOrder(DEFAULT_MENU_ORDER);
    setPinnedTabs(["applications", "announcements", "commissions"]);
    setWidgetOrder([...DEFAULT_WIDGET_ORDER]);
    setHiddenWidgets([]);
    setAccentTheme("sea");
  }

  const [appSubtab, setAppSubtab] = useState<"team" | "delegate" | "delegation">("team");
  const [teamSubtab, setTeamSubtab] = useState<"team" | "leaders" | "speaker">("team");
  const [contentSubtab, setContentSubtab] = useState<"announcements" | "sponsors" | "legal">("announcements");
  const [editingSponsor, setEditingSponsor] = useState<SponsorRecord | null>(null);
  const [settingsSubtab, setSettingsSubtab] = useState<"general" | "members" | "modules">("general");
  const [activeModule, setActiveModule] = useState<"pr" | "depot" | "mail-ik" | "mail-finans" | "qr">("pr");
  const [gossipFilter, setGossipFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const [applicationDepartmentFilter, setApplicationDepartmentFilter] = useState<
    ApplicationDepartmentId | "all"
  >("all");

  const [applicationDeadline, setApplicationDeadline] = useState("");
  const [settings, setSettings] = useState<SiteSettings>(defaultSiteSettings);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [applications, setApplications] = useState<ApplicationData>({
    total: 0,
    items: [],
  });
  const [team, setTeam] = useState<PersonRecord[]>([]);
  const [speakers, setSpeakers] = useState<PersonRecord[]>([]);
  const [sponsors, setSponsors] = useState<SponsorRecord[]>([]);
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRecord[]>([]);
  const [gossip, setGossip] = useState<GossipRecord[]>([]);

  const [editingCommission, setEditingCommission] = useState<CommissionRecord | null>(null);
  const [commissionPresidents, setCommissionPresidents] = useState<CommissionPresident[]>([]);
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
          nextGossipRes,
        ] = await Promise.all([
          requestJson<SiteSettings>("/api/admin/settings"),
          requestJson<AnnouncementRecord[]>("/api/admin/announcements"),
          requestJson<ApplicationData>("/api/admin/applications"),
          requestJson<PersonRecord[]>("/api/admin/people?section=team"),
          requestJson<PersonRecord[]>("/api/admin/people?section=speaker"),
          requestJson<SponsorRecord[]>("/api/admin/sponsors"),
          requestJson<MemberRecord[]>("/api/admin/members"),
          requestJson<CommissionRecord[]>("/api/admin/commissions"),
          requestJson<FeedbackRecord[]>("/api/admin/feedback").catch(() => []),
          requestJson<{ items?: GossipRecord[] }>("/api/admin/gossip").catch(() => ({ items: [] })),
        ]);
        setSettings(nextSettings);
        setAnnouncements(nextAnnouncements);
        setApplications(nextApplications);
        setTeam(nextTeam);
        setSpeakers(nextSpeakers);
        setSponsors(nextSponsors);
        setMembers(nextMembers);
        setCommissions(nextCommissions);
        setFeedback(Array.isArray(nextFeedback) ? nextFeedback : []);
        setGossip(Array.isArray(nextGossipRes.items) ? nextGossipRes.items : []);
        setApplicationDeadline(toDatetimeLocalInput(nextSettings.applicationDeadline));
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
    void loadPanel();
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
      eventDurationDays: Number(formData.get("eventDurationDays") ?? 2),
      venue: String(formData.get("venue") ?? ""),
      instagramUrl: String(formData.get("instagramUrl") ?? ""),
      contactEmail: String(formData.get("contactEmail") ?? ""),
      applicationDeadline: String(formData.get("applicationDeadline") ?? ""),
      applicationOpen: formData.get("applicationOpen") === "on",
      applicationPolicyUrl: String(formData.get("applicationPolicyUrl") ?? ""),
      applicationCapacity: formData.get("applicationCapacity")
        ? Number(formData.get("applicationCapacity"))
        : null,
      participantCapacity: formData.get("participantCapacity")
        ? Number(formData.get("participantCapacity"))
        : null,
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
    await runAction(async () => {
      await requestJson("/api/admin/announcements", {
        method: "POST",
        body: JSON.stringify({
          title: String(formData.get("title") ?? ""),
          body: String(formData.get("body") ?? ""),
          published: formData.get("published") === "on",
        }),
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
    }, "Kayıt silindi.");
  }

  async function updateGossipStatus(id: string, status: GossipRecord["status"]) {
    await runAction(async () => {
      await requestJson(`/api/admin/gossip/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
    }, status === "approved" ? "Paylaşım onaylandı ve yayına alındı." : "Paylaşım reddedildi.");
  }

  async function updateApplicationStatus(id: string, status: ApplicationRecord["status"]) {
    await runAction(async () => {
      await requestJson(`/api/admin/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
    }, "Başvuru durumu güncellendi.");
  }

  async function updatePaymentStatus(
    id: string,
    paymentStatus: ApplicationRecord["paymentStatus"],
    paymentReference: string,
  ) {
    await runAction(async () => {
      await requestJson(`/api/admin/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ paymentStatus, paymentReference }),
      });
    }, "Ödeme durumu kaydedildi.");
  }

  async function issueCertificate(id: string) {
    await runAction(async () => {
      const result = await requestJson<{ certificateNumber: string }>(
        `/api/admin/applications/${id}/certificate`,
        { method: "POST" },
      );
      setCertificateLinks((current) => ({ ...current, [id]: result.certificateNumber }));
    }, "Sertifika düzenlendi.");
  }

  async function showApplicationQr(item: ApplicationRecord) {
    const url = `${window.location.origin}/kapi/${item.id}`;
    try {
      const dataUrl = await QRCode.toDataURL(url, {
        width: 320,
        margin: 1,
        color: { dark: "#0a0a0a", light: "#ffffff" },
      });
      setQrModal({ name: item.fullName, url, dataUrl });
    } catch {
      setError("QR kodu oluşturulamadı.");
    }
  }

  async function savePerson(event: FormEvent<HTMLFormElement>, section: "team" | "speaker") {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    await runAction(async () => {
      await requestJson("/api/admin/people", {
        method: "POST",
        body: JSON.stringify({
          section,
          name: String(values.get("name") ?? ""),
          title: String(values.get("title") ?? ""),
          bio: String(values.get("bio") ?? ""),
          imageUrl: String(values.get("imageUrl") ?? ""),
          sortOrder: Number(values.get("sortOrder") ?? 0),
          visible: values.get("visible") === "on",
        }),
      });
      form.reset();
    }, section === "team" ? "Ekip üyesi eklendi." : "Konuşmacı eklendi.");
  }

  async function saveSponsor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      name: String(values.get("name") ?? "").trim(),
      logoUrl: String(values.get("logoUrl") ?? "").trim(),
      websiteUrl: String(values.get("websiteUrl") ?? "").trim(),
      sortOrder: Number(values.get("sortOrder") ?? 0),
      visible: values.get("visible") === "on",
    };
    const isEditing = Boolean(editingSponsor);
    await runAction(async () => {
      await requestJson(
        isEditing ? `/api/admin/sponsors/${editingSponsor!.id}` : "/api/admin/sponsors",
        {
          method: isEditing ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      );
      form.reset();
      setEditingSponsor(null);
    }, isEditing ? "Sponsor güncellendi." : "Sponsor eklendi.");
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
    await runAction(async () => {
      await requestJson("/api/admin/members", {
        method: "POST",
        body: JSON.stringify({
          email: String(values.get("email") ?? ""),
          role: memberRole,
          department: memberRole === "admin" || !memberDepartment ? null : memberDepartment,
          allowedIps,
        }),
      });
      form.reset();
    }, "Panel üyesi eklendi.");
  }

  async function saveCommission(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const topicsRaw = String(values.get("topics") ?? "");
    const topics = topicsRaw
      .split(/\r?\n|,/)
      .map((t) => t.trim())
      .filter(Boolean);
    const payload = {
      slug: String(values.get("slug") ?? "").trim(),
      name: String(values.get("name") ?? "").trim(),
      description: String(values.get("description") ?? "").trim(),
      presidentName: formatCommissionPresidentNames(commissionPresidents.map((p) => ({ firstName: p.firstName.trim(), lastName: p.lastName.trim(), role: p.role.trim() || "Komite Başkanı", imageUrl: p.imageUrl.trim() })).filter((p) => p.firstName || p.lastName).slice(0, 3)),
      presidents: commissionPresidents.map((p) => ({ firstName: p.firstName.trim(), lastName: p.lastName.trim(), role: p.role.trim() || "Komite Başkanı", imageUrl: p.imageUrl.trim() })).filter((p) => p.firstName || p.lastName).slice(0, 3),
      topics,
      sortOrder: Number(values.get("sortOrder") ?? 0),
      visible: values.get("visible") === "on",
    };

    await runAction(async () => {
      if (editingCommission) {
        await requestJson(`/api/admin/commissions/${editingCommission.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setEditingCommission(null);
        setCommissionPresidents([]);
      } else {
        await requestJson("/api/admin/commissions", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setCommissionPresidents([]);
      }
      form.reset();
    }, editingCommission ? "Komite güncellendi." : "Komite eklendi.");
  }

  // Computed Metrics
  const delegateCount = applications.items.filter((a) => a.department === "DELEGE").length;
  const delegationCount = applications.items.filter((a) => a.department === "DELEGASYON").length;
  const teamAppCount = applications.items.filter(
    (a) => a.department !== "DELEGE" && a.department !== "DELEGASYON",
  ).length;
  const pendingGossipCount = gossip.filter((g) => g.status === "pending").length;

  const tabs: { id: AdminTab; label: string; badge?: number; show: boolean }[] = [
    { id: "overview", label: "Genel Bakış", show: true },
    { id: "applications", label: "Başvurular", badge: applications.items.length, show: true },
    { id: "announcements", label: "Duyuru Yönetimi", badge: announcements.length, show: canManageContent || canPostAnnouncements },
    { id: "feedback", label: "Feedback", badge: feedback.length, show: canManageContent },
    { id: "gossip", label: "AnaGossipKutusu", badge: pendingGossipCount || undefined, show: canManageContent },
    { id: "commissions", label: "Komiteler", show: canManageContent },
    { id: "program", label: "Program", show: canManageContent },
    { id: "team", label: "Ekip Yönetimi", show: canManageContent },
    { id: "content", label: "Site İçerikleri", show: canManageContent || canPostAnnouncements },
    { id: "settings", label: "Ayarlar", show: true },
  ];

  const orderedTabIds = [...menuOrder, ...DEFAULT_MENU_ORDER.filter((id) => !menuOrder.includes(id))];
  const visibleTabs = orderedTabIds
    .map((id) => tabs.find((t) => t.id === id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t && t.show));
  const pinnedVisibleTabs = visibleTabs.filter((t) => pinnedTabs.includes(t.id));

  const effectiveDepartmentFilter = isScoped
    ? (department ?? "all")
    : applicationDepartmentFilter;

  const filteredApplications = applications.items.filter((app) => {
    if (appSubtab === "delegate") return app.department === "DELEGE";
    if (appSubtab === "delegation") return app.department === "DELEGASYON";
    const isTeamApp = app.department !== "DELEGE" && app.department !== "DELEGASYON";
    return (
      isTeamApp &&
      (effectiveDepartmentFilter === "all" || app.department === effectiveDepartmentFilter)
    );
  });

  const filteredGossip =
    gossipFilter === "all" ? gossip : gossip.filter((g) => g.status === gossipFilter);

  const tabTitles: Record<AdminTab, { title: string; desc: string }> = {
    overview: { title: "Genel Bakış", desc: "Organizasyon özeti, modüler widgetlar ve hızlı erişim." },
    applications: { title: "Başvurular", desc: "Ekip, delege ve okul delegasyonu başvurularını yönetin." },
    announcements: { title: "Duyuru Yönetimi", desc: "Çoklu kategori desteğiyle duyuru oluşturun, düzenleyin ve yayımlayın." },
    feedback: { title: "Feedback", desc: "Katılımcı puanlamaları, öneri ve şikâyetler." },
    gossip: { title: "AnaGossipKutusu", desc: "Anonim gönderileri onaylayın, reddedin veya silin." },
    commissions: { title: "Komiteler", desc: "Komite içeriklerini, 1–3 başkanı ve başlıkları düzenleyin." },
    program: { title: "Program", desc: "Etkinlik günlerini ve oturum zaman çizelgesini yönetin." },
    team: { title: "Ekip Yönetimi", desc: "Ekip başkanlarını, üyeleri ve konuşmacıları tek yerden yönetin." },
    content: { title: "Site İçerikleri", desc: "Duyurular, sponsorlar ve hukuki metin taslakları." },
    settings: { title: "Ayarlar", desc: "Etkinlik bilgileri, yetkililer ve departman modülleri." },
  };

  const widgetLabels: Record<DashboardWidgetId, string> = {
    kpis: "İstatistik Kutuları",
    quickActions: "Hızlı Tuşlar Dock'u",
    activity: "Son Aktiviteler",
    rolesCard: "Rol & Sistem Kartı",
  };

  return (
    <div className={`admin-shell studio-shell studio-theme-${accentTheme}`}>
      {/* Üst Oyuncak/Pop Komuta Barı */}
      <header className="studio-topbar" aria-label="Admin üst çubuk">
        <div className="studio-brand-wrap">
          <Link href="/" className="studio-brand">
            <Image src="/elis-calistay-logo.png" alt="ELİS ÇALIŞTAY" width={36} height={36} />
            <div>
              <strong>ELİS Studio</strong>
              <span className="studio-role-chip">{roleLabel}</span>
            </div>
          </Link>

          {pinnedVisibleTabs.length > 0 && (
            <div className="studio-pinned-bar" aria-label="Sabitlenen kısayollar">
              {pinnedVisibleTabs.map((tab) => (
                <button
                  key={`pin-${tab.id}`}
                  type="button"
                  className={`studio-pin-pill ${activeTab === tab.id ? "active" : ""}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setError("");
                    setNotice("");
                  }}
                >
                  <span>📌 {tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className="studio-badge">{tab.badge}</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="studio-top-actions">
          <button
            type="button"
            className={`studio-action-btn ${customizeMode ? "is-active" : ""}`}
            onClick={() => setCustomizeMode((v) => !v)}
          >
            {customizeMode ? "✓ Bitti" : "🎨 Kişiselleştir"}
          </button>
          <button
            type="button"
            className="studio-action-btn"
            onClick={() => void loadPanel()}
            disabled={loading || saving}
          >
            {loading ? "…" : "↻ Yenile"}
          </button>
          <Link href="/" className="studio-action-btn">
            Siteye Dön
          </Link>
          <SignOutButton redirectUrl="/admin/sign-in">
            <button type="button" className="studio-action-btn is-danger">
              Çıkış
            </button>
          </SignOutButton>
        </div>
      </header>

      {/* Kişiselleştirme Araç Çubuğu */}
      {customizeMode && (
        <section className="studio-customize-bar" aria-label="Panel kişiselleştirme">
          <div className="studio-customize-row">
            <strong>🎛️ Menü Düzeni & Tema:</strong>
            <div className="studio-theme-swatches">
              {(
                [
                  { id: "sea", label: "Deniz Mavisi", color: "#0284c7" },
                  { id: "navy", label: "Gece Laciverti", color: "#06142e" },
                  { id: "sky", label: "Gökyüzü", color: "#38bdf8" },
                  { id: "teal", label: "Turkuaz", color: "#0d9488" },
                ] as const
              ).map((sw) => (
                <button
                  key={sw.id}
                  type="button"
                  className={`studio-swatch ${accentTheme === sw.id ? "active" : ""}`}
                  style={{ background: sw.color }}
                  title={sw.label}
                  onClick={() => setAccentTheme(sw.id)}
                >
                  {accentTheme === sw.id ? "✓" : ""}
                </button>
              ))}
            </div>
            <div className="studio-widget-toggles">
              {DEFAULT_WIDGET_ORDER.map((wid) => {
                const isHidden = hiddenWidgets.includes(wid);
                return (
                  <button
                    key={wid}
                    type="button"
                    className={`studio-toggle-chip ${isHidden ? "is-off" : "is-on"}`}
                    onClick={() => toggleWidgetVisibility(wid)}
                  >
                    {isHidden ? "＋" : "✓"} {widgetLabels[wid]}
                  </button>
                );
              })}
            </div>
            <button type="button" className="studio-reset-btn" onClick={resetAdminStudioPrefs}>
              ↺ Varsayılana Sıfırla
            </button>
          </div>
          <p className="studio-customize-hint">
            İpucu: Menüdeki butonlarda <strong>◀ / ▶</strong> tuşlarıyla yerlerini değiştir, <strong>📌</strong> ile üst çubuğa sabitle. Genel Bakış&apos;ta widgetları <strong>↑ / ↓</strong> ile sırala.
          </p>
        </section>
      )}

      {/* Yatay Oyuncak Pill Menü */}
      <nav className={`studio-dock ${customizeMode ? "is-editing" : ""}`} aria-label="Yönetim menüsü">
        {visibleTabs.map((tab) => {
          const isPinned = pinnedTabs.includes(tab.id);
          return (
            <div key={tab.id} className="studio-dock-item">
              {customizeMode && (
                <button
                  type="button"
                  className="studio-mini-ctrl"
                  title="Sola taşı"
                  onClick={() => moveMenuTab(tab.id, -1)}
                >
                  ◀
                </button>
              )}
              <button
                type="button"
                className={`studio-dock-btn ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  setError("");
                  setNotice("");
                }}
              >
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="studio-badge">{tab.badge}</span>
                )}
              </button>
              {customizeMode && (
                <>
                  <button
                    type="button"
                    className={`studio-mini-ctrl ${isPinned ? "is-pinned" : ""}`}
                    title={isPinned ? "Sabitlemeyi kaldır" : "Üst çubuğa sabitle"}
                    onClick={() => togglePinTab(tab.id)}
                  >
                    📌
                  </button>
                  <button
                    type="button"
                    className="studio-mini-ctrl"
                    title="Sağa taşı"
                    onClick={() => moveMenuTab(tab.id, 1)}
                  >
                    ▶
                  </button>
                </>
              )}
            </div>
          );
        })}
      </nav>

      {/* Main Content */}
      <main className="admin-main studio-main" style={{ marginRight: 0 }}>
        <header className="studio-page-head">
          <div>
            <h1>{tabTitles[activeTab].title}</h1>
            <p>{tabTitles[activeTab].desc}</p>
          </div>
          <span className="studio-user-pill" title={email}>{email}</span>
        </header>

        {error && <p className="alert alert-error" style={{ marginBottom: 16 }} role="alert">{error}</p>}
        {notice && <p className="alert alert-success" style={{ marginBottom: 16 }} role="status">{notice}</p>}

        {/* QR Modal */}
        {qrModal && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(10,10,10,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1200,
              padding: 16,
            }}
            onClick={() => setQrModal(null)}
          >
            <div
              className="admin-panel-box"
              style={{ maxWidth: 360, width: "100%", textAlign: "center", marginBottom: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrModal.dataUrl} alt={qrModal.name} style={{ margin: "0 auto 12px", width: 220 }} />
              <h3 style={{ marginBottom: 4 }}>{qrModal.name}</h3>
              <p style={{ fontSize: 12, wordBreak: "break-all", marginBottom: 16 }}>{qrModal.url}</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setQrModal(null)}>
                Kapat
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: GENEL BAKIŞ (Modüler & Kişiselleştirilebilir Widget Panosu) */}
        {activeTab === "overview" && (
          <div className="studio-widgets-stack">
            {widgetOrder.map((widgetId) => {
              if (hiddenWidgets.includes(widgetId)) return null;

              const widgetControls = customizeMode ? (
                <div className="studio-widget-controls">
                  <span className="studio-widget-tag">{widgetLabels[widgetId]}</span>
                  <div>
                    <button
                      type="button"
                      className="studio-mini-ctrl"
                      title="Yukarı taşı"
                      onClick={() => moveWidget(widgetId, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="studio-mini-ctrl"
                      title="Aşağı taşı"
                      onClick={() => moveWidget(widgetId, 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="studio-mini-ctrl"
                      title="Gizle"
                      onClick={() => toggleWidgetVisibility(widgetId)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ) : null;

              if (widgetId === "kpis") {
                return (
                  <section key={widgetId} className={`studio-widget ${customizeMode ? "is-editing" : ""}`}>
                    {widgetControls}
                    <div className="studio-kpi-grid">
                      <div className="studio-kpi-card tone-blue">
                        <span>Toplam Delege</span>
                        <strong>{delegateCount}</strong>
                      </div>
                      <div className="studio-kpi-card tone-navy">
                        <span>Toplam Delegasyon</span>
                        <strong>{delegationCount}</strong>
                      </div>
                      <div className="studio-kpi-card tone-sky">
                        <span>Ekip Başvurusu</span>
                        <strong>{teamAppCount}</strong>
                      </div>
                      <div className="studio-kpi-card tone-white">
                        <span>Feedback</span>
                        <strong>{feedback.length}</strong>
                      </div>
                      <div className="studio-kpi-card tone-ice">
                        <span>Bekleyen Gossip</span>
                        <strong>{pendingGossipCount}</strong>
                      </div>
                    </div>
                  </section>
                );
              }

              if (widgetId === "quickActions") {
                return (
                  <section key={widgetId} className={`studio-widget studio-card ${customizeMode ? "is-editing" : ""}`}>
                    {widgetControls}
                    <h2 className="studio-card-title">Hızlı Tuşlar</h2>
                    <div className="studio-shortcuts">
                      <button type="button" className="studio-shortcut-btn" onClick={() => setActiveTab("applications")}>
                        <span>📋</span>
                        <strong>Başvurular</strong>
                      </button>
                      {(canManageContent || canPostAnnouncements) && (
                        <button type="button" className="studio-shortcut-btn" onClick={() => setActiveTab("announcements")}>
                          <span>📢</span>
                          <strong>Duyuru Ekle</strong>
                        </button>
                      )}
                      {canManageContent && (
                        <button type="button" className="studio-shortcut-btn" onClick={() => setActiveTab("commissions")}>
                          <span>🧩</span>
                          <strong>Komiteler</strong>
                        </button>
                      )}
                      {canManageContent && (
                        <button type="button" className="studio-shortcut-btn" onClick={() => setActiveTab("program")}>
                          <span>🗓️</span>
                          <strong>Program</strong>
                        </button>
                      )}
                      <Link href="/admin/roller" className="studio-shortcut-btn">
                        <span>🎭</span>
                        <strong>Roller & Yetkiler</strong>
                      </Link>
                      <button type="button" className="studio-shortcut-btn" onClick={() => setActiveTab("settings")}>
                        <span>⚙️</span>
                        <strong>Ayarlar</strong>
                      </button>
                    </div>
                  </section>
                );
              }

              if (widgetId === "activity") {
                return (
                  <section key={widgetId} className={`studio-widget studio-card ${customizeMode ? "is-editing" : ""}`}>
                    {widgetControls}
                    <h2 className="studio-card-title">Son Aktiviteler</h2>
                    <div className="admin-list">
                      {applications.items.slice(0, 5).map((app) => (
                        <div key={app.id} className="admin-record studio-record">
                          <div className="admin-record-header">
                            <div>
                              <p className="admin-record-title">{app.fullName}</p>
                              <p className="admin-record-meta">
                                {app.department || "Genel"} · {app.schoolOrWorkplace} · {formatDate(app.createdAt)}
                              </p>
                            </div>
                            <span className="tag">{statusLabels[app.status]}</span>
                          </div>
                        </div>
                      ))}
                      {applications.items.length === 0 && (
                        <p style={{ fontSize: 14, color: "var(--muted-light)" }}>Henüz kayıtlı başvuru bulunmuyor.</p>
                      )}
                    </div>
                  </section>
                );
              }

              if (widgetId === "rolesCard") {
                return (
                  <section key={widgetId} className={`studio-widget studio-card studio-system-card ${customizeMode ? "is-editing" : ""}`}>
                    {widgetControls}
                    <div className="studio-system-grid">
                      <div>
                        <span className="studio-mini-label">Aktif Rolünüz</span>
                        <h3 className="studio-system-title">{roleLabel}</h3>
                        <p className="studio-system-desc">Menüyü ve widgetları üstteki <strong>🎨 Kişiselleştir</strong> tuşuyla dilediğin gibi sıralayabilir ve sabitleyebilirsin.</p>
                      </div>
                      <div className="studio-system-actions">
                        <Link href="/admin/roller" className="studio-action-btn is-active">
                          🎭 Rol Panelini Aç
                        </Link>
                        <button type="button" className="studio-action-btn" onClick={() => setCustomizeMode(true)}>
                          🎨 Düzeni Değiştir
                        </button>
                      </div>
                    </div>
                  </section>
                );
              }

              return null;
            })}
          </div>
        )}

        {/* TAB 2: BAŞVURULAR */}
        {activeTab === "applications" && (
          <div>
            {canManageContent && (
              <ApplicationControlsAdmin onUpdated={() => void loadPanel()} />
            )}
            <div className="admin-subtabs">
              <button
                type="button"
                className={`pill-btn ${appSubtab === "team" ? "active" : ""}`}
                onClick={() => setAppSubtab("team")}
              >
                Ekip ({teamAppCount})
              </button>
              <button
                type="button"
                className={`pill-btn ${appSubtab === "delegate" ? "active" : ""}`}
                onClick={() => setAppSubtab("delegate")}
              >
                Delege ({delegateCount})
              </button>
              <button
                type="button"
                className={`pill-btn ${appSubtab === "delegation" ? "active" : ""}`}
                onClick={() => setAppSubtab("delegation")}
              >
                Delegasyon ({delegationCount})
              </button>

              {appSubtab === "team" && !isScoped && (
                <select
                  value={applicationDepartmentFilter}
                  onChange={(e) =>
                    setApplicationDepartmentFilter(e.target.value as ApplicationDepartmentId | "all")
                  }
                  style={{
                    marginLeft: "auto",
                    padding: "6px 10px",
                    fontSize: 13,
                    border: "1px solid var(--border-strong)",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--white)",
                  }}
                >
                  <option value="all">Tüm Departmanlar</option>
                  {applicationDepartmentIds
                    .filter((id) => id !== "DELEGE" && id !== "DELEGASYON")
                    .map((id) => (
                      <option key={id} value={id}>
                        {applicationDepartments[id].name}
                      </option>
                    ))}
                </select>
              )}
            </div>

            <div className="admin-panel-box">
              {filteredApplications.length === 0 ? (
                <p style={{ fontSize: 14, color: "var(--muted-light)" }}>Bu kategoride başvuru bulunamadı.</p>
              ) : (
                <div className="admin-list">
                  {filteredApplications.map((app) => (
                    <div key={app.id} className="admin-record">
                      <div className="admin-record-header">
                        <div>
                          <p className="admin-record-title">
                            {app.fullName}{" "}
                            <span className="tag" style={{ marginLeft: 6 }}>
                              {app.department || "Genel"}
                            </span>
                          </p>
                          <p className="admin-record-meta">
                            {app.email} · {app.schoolOrWorkplace} · {formatDate(app.createdAt)}
                          </p>
                        </div>
                        <div className="admin-record-actions">
                          <select
                            value={app.status}
                            disabled={saving}
                            onChange={(e) =>
                              void updateApplicationStatus(
                                app.id,
                                e.target.value as ApplicationRecord["status"],
                              )
                            }
                          >
                            <option value="pending">Bekliyor</option>
                            <option value="reviewing">İnceleniyor</option>
                            <option value="accepted">Kabul Edildi</option>
                            <option value="rejected">Reddedildi</option>
                          </select>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => void showApplicationQr(app)}
                          >
                            QR
                          </button>
                          {(app.department === "DELEGE" || app.department === "DELEGASYON") && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={saving}
                              onClick={() => void issueCertificate(app.id)}
                            >
                              {certificateLinks[app.id] || app.certificateNumber ? "Sertifika ✓" : "Sertifika"}
                            </button>
                          )}
                        </div>
                      </div>

                      {app.motivation && (
                        <p style={{ fontSize: 13, color: "var(--muted)", margin: 0 }}>{app.motivation}</p>
                      )}

                      {app.department === "DELEGASYON" && app.departmentAnswers?.participants && (
                        <DelegationRosterAnswers
                          applicationId={app.id}
                          value={app.departmentAnswers.participants}
                        />
                      )}

                      {(app.department === "DELEGE" || app.department === "DELEGASYON") && (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                          <span style={{ fontSize: 12, color: "var(--muted-light)" }}>Ödeme:</span>
                          <select
                            value={app.paymentStatus}
                            onChange={(e) =>
                              void updatePaymentStatus(
                                app.id,
                                e.target.value as ApplicationRecord["paymentStatus"],
                                paymentReferences[app.id] ?? app.paymentReference,
                              )
                            }
                            style={{ padding: "4px 8px", fontSize: 12, border: "1px solid var(--border-strong)", borderRadius: 4 }}
                          >
                            <option value="unpaid">Ödenmedi</option>
                            <option value="pending">Onay Bekliyor</option>
                            <option value="paid">Ödendi</option>
                            <option value="refunded">İade Edildi</option>
                            <option value="not_required">Gerekmiyor</option>
                          </select>
                          <input
                            placeholder="Dekont / Ref"
                            value={paymentReferences[app.id] ?? app.paymentReference}
                            onChange={(e) =>
                              setPaymentReferences((prev) => ({ ...prev, [app.id]: e.target.value }))
                            }
                            style={{ padding: "4px 8px", fontSize: 12, border: "1px solid var(--border-strong)", borderRadius: 4, width: 160 }}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: FEEDBACK */}
        {activeTab === "feedback" && canManageContent && (
          <div className="admin-panel-box">
            <h2>Gelen Geri Bildirimler ({feedback.length})</h2>
            {feedback.length === 0 ? (
              <p style={{ fontSize: 14, color: "var(--muted-light)" }}>Henüz geri bildirim bulunmuyor.</p>
            ) : (
              <div className="admin-list">
                {feedback.map((item) => (
                  <div key={item.id} className="admin-record">
                    <div className="admin-record-header">
                      <div>
                        <p className="admin-record-title">
                          <span className="tag" style={{ marginRight: 8 }}>
                            {feedbackTypeLabels[item.feedbackType] || item.feedbackType}
                          </span>
                          {item.rating ? `${"★".repeat(item.rating)}${"☆".repeat(5 - item.rating)}` : ""}
                        </p>
                        <p className="admin-record-meta">
                          {item.name || "Anonim"} {item.email ? `· ${item.email}` : ""} · {formatDate(item.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={saving}
                        onClick={() => void deleteRecord("feedback", item.id)}
                      >
                        Sil
                      </button>
                    </div>
                    <p style={{ fontSize: 14, color: "var(--ink-soft)", whiteSpace: "pre-wrap", margin: 0 }}>
                      {item.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ANAGOSSİPKUTUSU */}
        {activeTab === "gossip" && canManageContent && (
          <div>
            <div className="admin-subtabs">
              {(["pending", "approved", "rejected", "all"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`pill-btn ${gossipFilter === status ? "active" : ""}`}
                  onClick={() => setGossipFilter(status)}
                >
                  {status === "pending" && `Onay Bekleyen (${pendingGossipCount})`}
                  {status === "approved" && "Onaylananlar"}
                  {status === "rejected" && "Reddedilenler"}
                  {status === "all" && `Tümü (${gossip.length})`}
                </button>
              ))}
            </div>

            <div className="admin-panel-box">
              {filteredGossip.length === 0 ? (
                <p style={{ fontSize: 14, color: "var(--muted-light)" }}>Bu filtrede paylaşım yok.</p>
              ) : (
                <div className="admin-list">
                  {filteredGossip.map((item) => (
                    <div key={item.id} className="admin-record">
                      <div className="admin-record-header">
                        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                          <span className="tag">{gossipCategoryLabels[item.category] || item.category}</span>
                          <span
                            className={`tag ${
                              item.status === "approved"
                                ? "tag-success"
                                : item.status === "rejected"
                                  ? "tag-danger"
                                  : "tag-warning"
                            }`}
                          >
                            {item.status === "approved"
                              ? "Yayında"
                              : item.status === "rejected"
                                ? "Reddedildi"
                                : "Onay Bekliyor"}
                          </span>
                          <span className="admin-record-meta">{formatDate(item.createdAt)}</span>
                        </div>
                        <div className="admin-record-actions">
                          {item.status !== "approved" && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={saving}
                              onClick={() => void updateGossipStatus(item.id, "approved")}
                            >
                              Onayla
                            </button>
                          )}
                          {item.status !== "rejected" && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={saving}
                              onClick={() => void updateGossipStatus(item.id, "rejected")}
                            >
                              Reddet
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            disabled={saving}
                            onClick={() => void deleteRecord("gossip", item.id)}
                          >
                            Sil
                          </button>
                        </div>
                      </div>
                      <p style={{ fontSize: 14, color: "var(--ink-soft)", whiteSpace: "pre-wrap", margin: 0 }}>
                        {item.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: KOMİSYONLAR */}
        {activeTab === "commissions" && canManageContent && (
          <div>
            <div className="admin-panel-box">
              <h2>{editingCommission ? `Düzenle: ${editingCommission.name}` : "Yeni Komite Ekle"}</h2>
              <form
                key={editingCommission?.id || "new-commission"}
                onSubmit={saveCommission}
                className="admin-form"
              >
                <div className="form-grid-2">
                  <label>
                    Komite Adı
                    <input name="name" defaultValue={editingCommission?.name || ""} required />
                  </label>
                  <label>
                    Slug (URL)
                    <input name="slug" defaultValue={editingCommission?.slug || ""} required placeholder="ornek-komisyon" />
                  </label>
                  <label>
                    Sıra
                    <input name="sortOrder" type="number" defaultValue={editingCommission?.sortOrder ?? 0} />
                  </label>
                </div>
                <CommissionPresidentsEditor presidents={commissionPresidents} onChange={setCommissionPresidents} onError={setError} />
                <label>
                  Açıklama
                  <textarea name="description" defaultValue={editingCommission?.description || ""} rows={2} required />
                </label>
                <label>
                  Gündem & Çalışma Başlıkları (her satıra bir başlık)
                  <textarea
                    name="topics"
                    defaultValue={editingCommission?.topics?.join("\n") || ""}
                    rows={3}
                  />
                </label>
                <label className="checkbox-row">
                  <input name="visible" type="checkbox" defaultChecked={editingCommission?.visible ?? true} />
                  Sitede görünür olsun
                </label>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                    {editingCommission ? "Güncelle" : "Komite Ekle"}
                  </button>
                  {editingCommission && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => { setEditingCommission(null); setCommissionPresidents([]); }}
                    >
                      İptal
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="admin-panel-box">
              <h2>Mevcut Komiteler ({commissions.length})</h2>
              <div className="admin-list">
                {commissions.map((c) => (
                  <div key={c.id} className="admin-record">
                    <div className="admin-record-header">
                      <div>
                        <p className="admin-record-title">{c.name}</p>
                        <p className="admin-record-meta">
                          /komisyonlar/{c.slug} · Başkanlar: {parseCommissionPresidents(c.presidents, c.presidentName).map((p) => `${p.firstName} ${p.lastName}`.trim()).filter(Boolean).join(", ") || "Belirtilmedi"}
                        </p>
                      </div>
                      <div className="admin-record-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => { setEditingCommission(c); setCommissionPresidents(parseCommissionPresidents(c.presidents, c.presidentName)); }}
                        >
                          Düzenle
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => void deleteRecord("commissions", c.id)}
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "announcements" && (canManageContent || canPostAnnouncements) && (
          <AnnouncementsAdmin announcements={announcements} onReload={loadPanel} />
        )}

        {/* TAB 6: PROGRAM */}
        {activeTab === "program" && canManageContent && (
          <div className="admin-panel-box">
            <ScheduleAdmin />
          </div>
        )}

        {/* TAB 7: EKİP YÖNETİMİ (Ekip Üyeleri, Ekip Başkanları ve Konuşmacılar) */}
        {activeTab === "team" && canManageContent && (
          <div>
            <div className="admin-subtabs">
              <button
                type="button"
                className={`pill-btn ${teamSubtab === "team" ? "active" : ""}`}
                onClick={() => setTeamSubtab("team")}
              >
                Ekibimiz ({team.length})
              </button>
              <button
                type="button"
                className={`pill-btn ${teamSubtab === "leaders" ? "active" : ""}`}
                onClick={() => setTeamSubtab("leaders")}
              >
                Ekip Başkanları
              </button>
              <button
                type="button"
                className={`pill-btn ${teamSubtab === "speaker" ? "active" : ""}`}
                onClick={() => setTeamSubtab("speaker")}
              >
                Konuşmacılar ({speakers.length})
              </button>
            </div>

            {teamSubtab === "leaders" ? (
              <TeamLeadersEditor team={team} saving={saving} requestJson={requestJson} runAction={runAction} onError={setError} />
            ) : (
              <>
                <div className="admin-panel-box">
                  <h2>{teamSubtab === "team" ? "Yeni Ekip Üyesi" : "Yeni Konuşmacı"}</h2>
                  <form onSubmit={(e) => void savePerson(e, teamSubtab)} className="admin-form">
                    <div className="form-grid-2">
                      <label>Ad Soyad<input name="name" required /></label>
                      <label>Görev / Unvan<input name="title" required /></label>
                      <label>Fotoğraf URL<input name="imageUrl" placeholder="https://..." /></label>
                      <label>Sıra<input name="sortOrder" type="number" defaultValue={0} /></label>
                    </div>
                    <label>Kısa Bio<textarea name="bio" rows={2} /></label>
                    <label className="checkbox-row">
                      <input name="visible" type="checkbox" defaultChecked />
                      Sitede görünür olsun
                    </label>
                    <div>
                      <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>Ekle</button>
                    </div>
                  </form>
                </div>

                <div className="admin-panel-box">
                  <h2>{teamSubtab === "team" ? "Kayıtlı Ekip Üyeleri" : "Kayıtlı Konuşmacılar"}</h2>
                  <div className="admin-list">
                    {(teamSubtab === "team" ? team : speakers).map((person) => (
                      <div key={person.id} className="admin-record">
                        <div className="admin-record-header">
                          <div>
                            <p className="admin-record-title">{person.name}</p>
                            <p className="admin-record-meta">{person.title}</p>
                          </div>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => void deleteRecord("people", person.id)}
                          >
                            Sil
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 8: SİTE İÇERİKLERİ */}
        {activeTab === "content" && (
          <div>
            <div className="admin-subtabs">
              <button
                type="button"
                className={`pill-btn ${contentSubtab === "announcements" ? "active" : ""}`}
                onClick={() => setContentSubtab("announcements")}
              >
                Duyurular ({announcements.length})
              </button>
              {canManageContent && (
                <>
                  <button
                    type="button"
                    className={`pill-btn ${contentSubtab === "sponsors" ? "active" : ""}`}
                    onClick={() => setContentSubtab("sponsors")}
                  >
                    Sponsorlar ({sponsors.length})
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${contentSubtab === "legal" ? "active" : ""}`}
                    onClick={() => setContentSubtab("legal")}
                  >
                    Hukuki Metinler
                  </button>
                </>
              )}
            </div>

            {contentSubtab === "announcements" && (
              <AnnouncementsAdmin announcements={announcements} onReload={loadPanel} />
            )}

            {contentSubtab === "sponsors" && canManageContent && (
              <>
                <div className="admin-panel-box">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 12 }}>
                    <h2 style={{ margin: 0 }}>{editingSponsor ? `Sponsor Düzenle: ${editingSponsor.name}` : "Yeni Sponsor"}</h2>
                    {editingSponsor && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditingSponsor(null)}
                      >
                        İptal
                      </button>
                    )}
                  </div>
                  <form
                    key={editingSponsor?.id ?? "new-sponsor"}
                    onSubmit={saveSponsor}
                    className="admin-form"
                  >
                    <div className="form-grid-2">
                      <label>Ad<input name="name" defaultValue={editingSponsor?.name ?? ""} required /></label>
                      <label>Logo URL<input name="logoUrl" defaultValue={editingSponsor?.logoUrl ?? ""} placeholder="https://..." /></label>
                      <label>Web Sitesi URL<input name="websiteUrl" defaultValue={editingSponsor?.websiteUrl ?? ""} placeholder="https://..." /></label>
                      <label>Sıra<input name="sortOrder" type="number" defaultValue={editingSponsor?.sortOrder ?? 0} /></label>
                    </div>
                    <label className="checkbox-row">
                      <input name="visible" type="checkbox" defaultChecked={editingSponsor ? editingSponsor.visible : true} />
                      Sitede görünür olsun
                    </label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                        {editingSponsor ? "Değişiklikleri Kaydet" : "Ekle"}
                      </button>
                      {editingSponsor && (
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingSponsor(null)}>
                          Vazgeç
                        </button>
                      )}
                    </div>
                  </form>
                </div>
                <div className="admin-panel-box">
                  <h2>Kayıtlı Sponsorlar ({sponsors.length})</h2>
                  {sponsors.length === 0 ? (
                    <p style={{ fontSize: 13.5, color: "var(--muted)", margin: 0 }}>
                      Henüz kayıtlı sponsor bulunmuyor.
                    </p>
                  ) : (
                    <div className="admin-list">
                      {sponsors.map((s) => (
                        <div key={s.id} className="admin-record">
                          <div className="admin-record-header">
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                              {s.logoUrl && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={s.logoUrl}
                                  alt={s.name}
                                  style={{
                                    width: 44,
                                    height: 44,
                                    objectFit: "contain",
                                    border: "1px solid var(--border)",
                                    background: "#fafafa",
                                    padding: 4,
                                  }}
                                />
                              )}
                              <div>
                                <p className="admin-record-title">
                                  {s.name}{" "}
                                  <span className="tag" style={{ marginLeft: 6 }}>
                                    {s.visible ? "Yayında" : "Gizli"}
                                  </span>
                                </p>
                                <p className="admin-record-meta">
                                  Sıra: {s.sortOrder}
                                  {s.websiteUrl ? ` · ${s.websiteUrl}` : ""}
                                </p>
                              </div>
                            </div>
                            <div className="admin-record-actions">
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setEditingSponsor(s)}
                              >
                                Düzenle
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => {
                                  if (editingSponsor?.id === s.id) setEditingSponsor(null);
                                  void deleteRecord("sponsors", s.id);
                                }}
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
              </>
            )}

            {contentSubtab === "legal" && canManageContent && (
              <div className="admin-panel-box">
                <LegalAdmin />
              </div>
            )}
          </div>
        )}

        {/* TAB 9: AYARLAR & MODÜLLER */}
        {activeTab === "settings" && (
          <div>
            <div className="admin-subtabs">
              {canManageContent && (
                <>
                  <button
                    type="button"
                    className={`pill-btn ${settingsSubtab === "general" ? "active" : ""}`}
                    onClick={() => setSettingsSubtab("general")}
                  >
                    Etkinlik Ayarları
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${settingsSubtab === "members" ? "active" : ""}`}
                    onClick={() => setSettingsSubtab("members")}
                  >
                    Üyeler & IP
                  </button>
                </>
              )}
              <button
                type="button"
                className={`pill-btn ${settingsSubtab === "modules" ? "active" : ""}`}
                onClick={() => setSettingsSubtab("modules")}
              >
                Departman Modülleri
              </button>
            </div>

            {settingsSubtab === "general" && canManageContent && (
              <div className="admin-panel-box">
                <h2>Etkinlik Bilgileri</h2>
                <form onSubmit={saveSettings} className="admin-form">
                  <div className="form-grid-2">
                    <label>Etkinlik Tarihi<input name="eventDate" defaultValue={settings.eventDate} required /></label>
                    <label>Süre (Gün)<input name="eventDurationDays" type="number" min={1} max={3} defaultValue={settings.eventDurationDays} /></label>
                    <label>Mekân<input name="venue" defaultValue={settings.venue} required /></label>
                    <label>Instagram URL<input name="instagramUrl" defaultValue={settings.instagramUrl} required /></label>
                    <label>İletişim E-posta<input name="contactEmail" type="email" defaultValue={settings.contactEmail} /></label>
                    <label>Son Başvuru<input name="applicationDeadline" type="datetime-local" value={applicationDeadline} onChange={(e) => setApplicationDeadline(e.target.value)} /></label>
                    <label>Delege Ücreti (TL)<input name="delegateFee" type="number" defaultValue={settings.delegateFee} /></label>
                    <label>Delegasyon Ücreti (TL)<input name="delegationFee" type="number" defaultValue={settings.delegationFee} /></label>
                  </div>
                  <label>Ücrete Dahil Hizmetler<textarea name="includedServices" defaultValue={settings.includedServices} rows={2} /></label>
                  <label>Ödeme Yöntemleri<textarea name="paymentMethods" defaultValue={settings.paymentMethods} rows={2} /></label>
                  <label>İade Politikası<textarea name="refundPolicy" defaultValue={settings.refundPolicy} rows={2} /></label>
                  <input name="applicationOpen" type="hidden" value={settings.applicationOpen ? "on" : ""} />
                  <p style={{ margin: 0, fontSize: 12.5, color: "var(--muted)" }}>
                    Delege, Delegasyon ve Ekip başvurularını bağımsız olarak açıp kapatmak için{" "}
                    <strong>Başvurular → Başvuru Yönetimi</strong> bölümünü kullanın.
                  </p>
                  <div>
                    <button type="submit" className="btn btn-primary" disabled={saving}>Ayarları Kaydet</button>
                  </div>
                </form>
              </div>
            )}

            {settingsSubtab === "members" && canManageContent && (
              <>
                <div className="admin-panel-box">
                  <h2>Panel Üyesi Ekle</h2>
                  <form onSubmit={saveMember} className="admin-form">
                    <div className="form-grid-2">
                      <label>E-posta<input name="email" type="email" required /></label>
                      <label>
                        Rol
                        <select name="role" defaultValue="member">
                          <option value="admin">Admin</option>
                          <option value="president">Departman Başkanı</option>
                          <option value="member">Departman Üyesi</option>
                        </select>
                      </label>
                      <label>
                        Departman
                        <select name="department" defaultValue="">
                          <option value="">Tümü / Yok</option>
                          {["PR", "SAHA", "IT", "FINANS", "IK"].map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </label>
                      <label>İzinli IP’ler (virgülle)<input name="allowedIps" /></label>
                    </div>
                    <div><button type="submit" className="btn btn-primary btn-sm" disabled={saving}>Üye Ekle</button></div>
                  </form>
                </div>
                <div className="admin-panel-box">
                  <h2>Kayıtlı Panel Üyeleri ({members.length})</h2>
                  <div className="admin-list">
                    {members.map((m) => (
                      <div key={m.id} className="admin-record">
                        <div className="admin-record-header">
                          <div>
                            <p className="admin-record-title">{m.email}</p>
                            <p className="admin-record-meta">{m.role} {m.department ? `· ${m.department}` : ""}</p>
                          </div>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => void deleteRecord("members", m.id)}>Sil</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {settingsSubtab === "modules" && (
              <div className="admin-panel-box">
                <div className="admin-subtabs">
                  {showModule("PR") && (
                    <button type="button" className={`pill-btn ${activeModule === "pr" ? "active" : ""}`} onClick={() => setActiveModule("pr")}>PR Eşya</button>
                  )}
                  {showModule("SAHA") && (
                    <button type="button" className={`pill-btn ${activeModule === "depot" ? "active" : ""}`} onClick={() => setActiveModule("depot")}>Depo</button>
                  )}
                  {(canManageContent || department === "IK") && (
                    <button type="button" className={`pill-btn ${activeModule === "mail-ik" ? "active" : ""}`} onClick={() => setActiveModule("mail-ik")}>İK Mail</button>
                  )}
                  {(canManageContent || department === "FINANS") && (
                    <button type="button" className={`pill-btn ${activeModule === "mail-finans" ? "active" : ""}`} onClick={() => setActiveModule("mail-finans")}>Finans Mail</button>
                  )}
                  {(showModule("SAHA") || showModule("IK")) && (
                    <button type="button" className={`pill-btn ${activeModule === "qr" ? "active" : ""}`} onClick={() => setActiveModule("qr")}>QR Tara</button>
                  )}
                </div>
                {activeModule === "pr" && <PrInventoryModule />}
                {activeModule === "depot" && <DepotModule />}
                {activeModule === "mail-ik" && <MailModule department="IK" canManageGoogle={canManageContent} />}
                {activeModule === "mail-finans" && <MailModule department="FINANS" canManageGoogle={canManageContent} />}
                {activeModule === "qr" && <QrScanner />}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
