import { redirect } from "next/navigation";
import { getPanelAccess } from "@/lib/admin-auth";
import DiscordRolesPanel from "@/components/discord-roles-panel";

export const dynamic = "force-dynamic";

export default async function AdminRolesPage() {
  const access = await getPanelAccess();
  if (!access.ok && access.status === 401) {
    redirect("/giris");
  }
  if (!access.ok || (access.role !== "owner" && !access.canManageRoles)) {
    redirect("/admin");
  }
  return <DiscordRolesPanel />;
}
