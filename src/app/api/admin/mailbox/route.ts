import { getPanelAccess, hasDepartmentAccess, jsonError } from "@/lib/admin-auth";
import { listGoogleMessages } from "@/lib/gmail";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const access = await getPanelAccess();
  if (!access.ok) return jsonError(access.message, access.status);

  const url = new URL(request.url);
  const department = url.searchParams.get("department");
  const folder = url.searchParams.get("folder");
  if ((department !== "IK" && department !== "FINANS") || (folder !== "inbox" && folder !== "sent")) {
    return jsonError("Posta kutusu seçimi geçersiz.", 400);
  }
  if (!hasDepartmentAccess(access, department)) return jsonError("Bu departman posta kutusuna erişim izniniz yok.", 403);

  try {
    const messages = await listGoogleMessages(folder);
    return Response.json(messages, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Gmail iletileri alınamadı.", 502);
  }
}
