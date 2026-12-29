export type PermissionKey =
  | "admin.access"
  | "roles.manage"
  | "users.manage"
  | "content.manage"
  | "applications.view"
  | "applications.review"
  | "committees.manage"
  | "announcements.publish"
  | "finance.manage"
  | "sponsors.manage"
  | "settings.manage"
  | "venny.manage";

export const ALL_PERMISSIONS: { key: PermissionKey; label: string; group: string }[] = [
  { key: "admin.access", label: "Yönetim Paneli Erişimi", group: "Genel" },
  { key: "roles.manage", label: "Rolleri Oluşturma & Düzenleme", group: "Genel" },
  { key: "users.manage", label: "Üye ve Rol Atama Yetkisi", group: "Genel" },
  { key: "settings.manage", label: "Site Ayarlarını Yönetme", group: "Genel" },
  { key: "content.manage", label: "İçerik ve Sayfa Düzenleme", group: "İçerik" },
  { key: "committees.manage", label: "Komiteleri Yönetme", group: "Akademi" },
  { key: "applications.view", label: "Başvuruları Görüntüleme", group: "Başvuru" },
  { key: "applications.review", label: "Başvuruları Değerlendirme", group: "Başvuru" },
  { key: "announcements.publish", label: "Duyuru Yayınlama", group: "İletişim" },
  { key: "finance.manage", label: "Finans & Ödeme Yönetimi", group: "Finans" },
  { key: "sponsors.manage", label: "Sponsorluk Yönetimi", group: "PR" },
  { key: "venny.manage", label: "Venny Studio Bağlantı Yönetimi", group: "Entegrasyon" },
];

export interface CustomRoleRecord {
  id: string;
  name: string;
  color: string;
  description: string;
  position: number;
  permissions: PermissionKey[];
  isSystem: boolean;
}

export function hasPermission(
  permissions: string[],
  required: PermissionKey,
  isOwner = false,
): boolean {
  if (isOwner) return true;
  return permissions.includes(required);
}
