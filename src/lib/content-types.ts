export type SiteSettings = {
  eventDate: string;
  eventDurationDays: number;
  venue: string;
  instagramUrl: string;
  contactEmail: string;
  applicationDeadline: string;
  applicationOpen: boolean;
  delegateApplicationsOpen: boolean;
  delegateApplicationsUpdatedAt: string;
  delegationApplicationsOpen: boolean;
  delegationApplicationsUpdatedAt: string;
  teamApplicationsOpen: boolean;
  teamApplicationsUpdatedAt: string;
  applicationPolicyUrl: string;
  applicationCapacity: number | null;
  participantCapacity: number | null;
  participationFee: string;
  delegateFee: number;
  delegationFee: number;
  paymentDeadline: string;
  includedServices: string;
  paymentMethods: string;
  refundPolicy: string;
};

export type Announcement = {
  id: string;
  title: string;
  summary: string;
  body: string;
  categories: string[];
  publishedAt: string;
  authorLabel: string;
  createdAt: string;
};

export type Activity = {
  id: string;
  action: string;
  description: string;
  actor: string;
  department: string | null;
  createdAt: string;
};

export type PublicPerson = {
  id: string;
  name: string;
  title: string;
  imageUrl: string;
  bio: string;
};

export type PublicSponsor = {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl: string;
};

export const applicationDepartmentIds = [
  "PR",
  "SAHA",
  "IT",
  "FINANS",
  "IK",
  "PRESS",
  "AKADEMI",
  "DELEGE",
  "DELEGASYON",
] as const;
export type ApplicationDepartmentId = (typeof applicationDepartmentIds)[number];
export type DepartmentAnswerField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "select" | "url" | "email" | "tel" | "number";
  required: boolean;
  maxLength: number;
  minLength?: number;
  min?: number;
  max?: number;
  placeholder?: string;
  options?: readonly string[];
};
type ApplicationDepartmentDefinition = {
  name: string;
  description: string;
  fields: readonly DepartmentAnswerField[];
};

export const applicationDepartments: Record<ApplicationDepartmentId, ApplicationDepartmentDefinition> = {
  PR: {
    name: "İletişim ve PR",
    description: "İçerik, sosyal medya ve medya iletişimi ekibinde yer al.",
    fields: [
      {
        key: "experience",
        label: "Deneyimleriniz nelerdir?",
        type: "textarea",
        required: true,
        minLength: 20,
        maxLength: 1200,
        placeholder: "Daha önce yaptığın işleri ve katkılarını paylaş.",
      },
      { key: "availability", label: "Verilen görevleri kaç gün içerisinde yerine getirebilirsiniz?", type: "text", required: true, minLength: 1, maxLength: 100 },
      { key: "extra", label: "Eklemek istedikleriniz?", type: "textarea", required: false, maxLength: 2000 },
    ],
  },
  SAHA: {
    name: "Saha Operasyonları",
    description: "Katılımcı karşılama, yönlendirme ve etkinlik akışını üstlen.",
    fields: [
      {
        key: "experience",
        label: "Deneyimleriniz nelerdir?",
        type: "textarea",
        required: true,
        minLength: 20,
        maxLength: 1200,
        placeholder: "Benzer etkinliklerdeki deneyiminden ve görev alabileceğin zamanlardan bahset.",
      },
      { key: "extra", label: "Eklemek istedikleriniz.", type: "textarea", required: false, maxLength: 2000 },
    ],
  },
  IT: {
    name: "Bilgi Teknolojileri",
    description: "Dijital altyapı, yazılım ve teknik destek süreçlerine katkı ver.",
    fields: [
      {
        key: "specialty",
        label: "Uzmanlık alanını seç",
        type: "select",
        required: true,
        maxLength: 100,
        options: [
          "Web ve yazılım",
          "Görsel-işitsel ve sahne sistemleri",
          "Ağ ve teknik destek",
          "Diğer",
        ],
      },
      {
        key: "tools",
        label: "Kullandığın teknolojileri ve ilgili deneyimini anlat",
        type: "textarea",
        required: true,
        minLength: 20,
        maxLength: 1200,
        placeholder: "Araçları, dilleri veya çözdüğün teknik işleri paylaş.",
      },
    ],
  },
  FINANS: {
    name: "Finans",
    description: "Bütçe, kaynak planlama ve finansal takip süreçlerini destekle.",
    fields: [
      {
        key: "experience",
        label: "Deneyimleriniz nelerdir?",
        type: "textarea",
        required: true,
        minLength: 20,
        maxLength: 1200,
        placeholder: "Daha önce yürüttüğün ilgili çalışmaları paylaş.",
      },
      {
        key: "sponsorship",
        label: "Net olarak ayarlayabileceğiniz bir sponsorluk var mı?",
        type: "textarea",
        required: false,
        maxLength: 1200,
      },
      { key: "extra", label: "Eklemek istedikleriniz.", type: "textarea", required: false, maxLength: 2000 },
    ],
  },
  DELEGE: {
    name: "Delege",
    description: "Bireysel delege olarak komisyon tercihlerinle başvur.",
    fields: [
      { key: "phone", label: "Telefon numaranız? (05** *** ** ** formatında yazınız.)", type: "tel", required: true, maxLength: 20 },
      { key: "grade", label: "Kaçıncı sınıfsınız?", type: "select", required: true, maxLength: 30, options: ["Hazırlık", "9", "10", "11", "12", "Mezun"] },
      { key: "firstCommission", label: "1. Komisyon Tercihiniz", type: "select", required: true, maxLength: 120, options: ["Avrupa Birliği ve Türkiye İlişkileri Komisyonu", "Adalet Sistemleri ve Yargı Bağımsızlığı Komisyonu", "Hukuk ve Anayasal Düzen Komisyonu", "Güvenlik ve Savunma Politikaları Komisyonu", "Siyasi Ekonomisi ve İdeolojik Akımlar Komisyonu", "İklim Politikaları ve Çevre Hukuku Komisyonu", "Dijital Hukuk ve Yapay Zekâ Komisyonu", "Bilim, Araştırma ve Yenilik Politikaları Komisyonu", "Turizm Ekonomisi ve Bölgesel Kalkınma Komisyonu"] },
      { key: "secondCommission", label: "2. Komisyon Tercihiniz", type: "select", required: true, maxLength: 120, options: ["Avrupa Birliği ve Türkiye İlişkileri Komisyonu", "Adalet Sistemleri ve Yargı Bağımsızlığı Komisyonu", "Hukuk ve Anayasal Düzen Komisyonu", "Güvenlik ve Savunma Politikaları Komisyonu", "Siyasi Ekonomisi ve İdeolojik Akımlar Komisyonu", "İklim Politikaları ve Çevre Hukuku Komisyonu", "Dijital Hukuk ve Yapay Zekâ Komisyonu", "Bilim, Araştırma ve Yenilik Politikaları Komisyonu", "Turizm Ekonomisi ve Bölgesel Kalkınma Komisyonu"] },
      { key: "experience", label: "Daha önceki deneyimleriniz? (varsa)", type: "textarea", required: false, maxLength: 1200 },
      { key: "reference", label: "Referans (varsa)", type: "text", required: false, maxLength: 300 },
      { key: "allergy", label: "Herhangi bir alerjiniz var mı?", type: "textarea", required: false, maxLength: 500 },
      { key: "extra", label: "Eklemek istedikleriniz", type: "textarea", required: false, maxLength: 2000 },
    ],
  },
  DELEGASYON: {
    name: "Okul / kurum delegasyonu",
    description: "Delegasyon başkanı bilgileriyle 5–20 katılımcı için başvurun.",
    fields: [
      { key: "phone", label: "Delegasyon başkanının telefon numarası", type: "tel", required: true, maxLength: 20 },
      { key: "participantCount", label: "Delegasyon katılımcı sayısı (minimum 5, maksimum 20)", type: "number", required: true, min: 5, max: 20, maxLength: 2 },
      { key: "allergy", label: "Herhangi bir besine alerjiniz var mı?", type: "textarea", required: false, maxLength: 1000 },
      { key: "reference", label: "Referans (varsa)", type: "text", required: false, maxLength: 300 },
      { key: "extra", label: "Eklemek istediğiniz (varsa)", type: "textarea", required: false, maxLength: 2000 },
    ],
  },
  IK: {
    name: "İnsan Kaynakları",
    description: "Ekip iletişimi, başvuru değerlendirme ve ekip gelişimine katkı ver.",
    fields: [
      {
        key: "experience",
        label: "İnsan kaynakları veya ekip yönetimi deneyimini anlat",
        type: "textarea",
        required: true,
        minLength: 20,
        maxLength: 1200,
        placeholder: "Ekiplerle çalışma ve iletişim deneyiminden bahset.",
      },
      {
        key: "scenario",
        label: "Ekip içinde bir anlaşmazlık olduğunda nasıl yaklaşırsın?",
        type: "textarea",
        required: true,
        minLength: 20,
        maxLength: 1200,
        placeholder: "Yaklaşımını kısa bir örnekle anlat.",
      },
    ],
  },
  PRESS: {
    name: "Press Ekibi",
    description: "Etkinlik fotoğrafçılığı ve görsel içerik üretiminde yer al.",
    fields: [
      { key: "experience", label: "Deneyimleriniz nelerdir?", type: "textarea", required: true, minLength: 20, maxLength: 1200 },
      { key: "camera", label: "Kameranızın markası ve modeli nedir?", type: "text", required: true, maxLength: 200 },
      { key: "samplePhoto", label: "Kameranızı kullanarak çektiğiniz örnek fotoğraf yükleyin", type: "url", required: true, maxLength: 1000 },
      { key: "extra", label: "Eklemek istedikleriniz?", type: "textarea", required: false, maxLength: 2000 },
    ],
  },
  AKADEMI: {
    name: "Akademi Ekibi",
    description: "Komisyon tercihlerinde delege deneyimine katkı ver.",
    fields: [
      { key: "experience", label: "Deneyimleriniz nelerdir? (En az 2 adet)", type: "textarea", required: true, minLength: 10, maxLength: 1200 },
      { key: "firstCommission", label: "1. Komisyon Tercihleriniz", type: "select", required: true, maxLength: 150, options: ["Avrupa Birliği ve Türkiye İlişkileri Komisyonu", "Adalet Sistemleri ve Yargı Bağımsızlığı Komisyonu", "Hukuk ve Anayasal Düzen Komisyonu", "Güvenlik ve Savunma Politikaları Komisyonu", "Siyasi Ekonomisi ve İdeolojik Akımlar Komisyonu", "İklim Politikaları ve Çevre Hukuku Komisyonu", "Dijital Hukuk ve Yapay Zekâ Komisyonu", "Bilim, Araştırma ve Yenilik Politikaları Komisyonu", "Turizm Ekonomisi ve Bölgesel Kalkınma Komisyonu"] },
      { key: "secondCommission", label: "2. Komisyon Tercihleriniz", type: "select", required: true, maxLength: 150, options: ["Avrupa Birliği ve Türkiye İlişkileri Komisyonu", "Adalet Sistemleri ve Yargı Bağımsızlığı Komisyonu", "Hukuk ve Anayasal Düzen Komisyonu", "Güvenlik ve Savunma Politikaları Komisyonu", "Siyasi Ekonomisi ve İdeolojik Akımlar Komisyonu", "İklim Politikaları ve Çevre Hukuku Komisyonu", "Dijital Hukuk ve Yapay Zekâ Komisyonu", "Bilim, Araştırma ve Yenilik Politikaları Komisyonu", "Turizm Ekonomisi ve Bölgesel Kalkınma Komisyonu"] },
      { key: "extra", label: "Eklemek istedikleriniz?", type: "textarea", required: false, maxLength: 2000 },
    ],
  },
};

export type DepartmentAnswers = Record<string, string>;

export function isApplicationDepartment(value: unknown): value is ApplicationDepartmentId {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(applicationDepartments, value);
}

export type PublicSiteData = {
  settings: SiteSettings;
  announcements: Announcement[];
  activities: Activity[];
  team: PublicPerson[];
  speakers: PublicPerson[];
  sponsors: PublicSponsor[];
  commissions: Commission[];
};

export const defaultSiteSettings: SiteSettings = {
  eventDate: "23–25 Haziran 2027",
  eventDurationDays: 3,
  venue: "Yakında",
  instagramUrl: "https://www.instagram.com/eliscalistay/",
  contactEmail: "",
  applicationDeadline: "",
  applicationOpen: true,
  delegateApplicationsOpen: true,
  delegateApplicationsUpdatedAt: "",
  delegationApplicationsOpen: true,
  delegationApplicationsUpdatedAt: "",
  teamApplicationsOpen: true,
  teamApplicationsUpdatedAt: "",
  applicationPolicyUrl: "",
  applicationCapacity: null,
  participantCapacity: null,
  participationFee: "",
  delegateFee: 850,
  delegationFee: 800,
  paymentDeadline: "2027-06-19",
  includedServices: "",
  paymentMethods: "",
  refundPolicy: "",
};

export const initialPublicSiteData: PublicSiteData = {
  settings: defaultSiteSettings,
  announcements: [],
  activities: [],
  team: [],
  speakers: [],
  sponsors: [],
  commissions: (applicationDepartments.DELEGE.fields.find((field) => field.key === "firstCommission")?.options ?? []).map((name, index) => ({
    id: String(index + 1), slug: "", name, description: "", presidentName: "", topics: [], sortOrder: index + 1, visible: true, createdAt: "", updatedAt: "",
  })),
};

export type CommissionPresident = {
  firstName: string;
  lastName: string;
  role: string;
  imageUrl: string;
};

export type Commission = {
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

export type AcademyPresident = {
  id: string;
  email: string;
  name: string;
  commissionSlug: string | null;
  role: "president" | "co_president";
  allowedIps: string[];
  lastIp: string | null;
  lastSeenAt: string | null;
  createdAt: string;
};
