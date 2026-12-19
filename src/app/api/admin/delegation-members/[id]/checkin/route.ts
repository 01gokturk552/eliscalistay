import { getPanelAccess, isSameOrigin, jsonError } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";
export async function POST(request: Request, context: {params:Promise<{id:string}>}) {
  const access=await getPanelAccess(); if(!access.ok)return jsonError(access.message,access.status);
  if(!isSameOrigin(request))return jsonError("İstek kaynağı doğrulanamadı.",403);
  if(!access.canManageContent&&!access.canReviewApplications)return jsonError("Giriş doğrulama yetkiniz yok.",403);
  const {id}=await context.params;
  try {
    const sql=getSql(); const found=await sql`SELECT m.id,m.checked_in_at,a.status,a.payment_status,a.department FROM delegation_members m JOIN applications a ON a.id=m.application_id WHERE m.id=${id} LIMIT 1`;
    if(!found.length)return jsonError("Katılımcı bulunamadı.",404);
    const row=found[0]; if(row.status!=="accepted"||!['paid','not_required'].includes(String(row.payment_status)))return jsonError("Ödemesi doğrulanmamış katılımcı için giriş açılamaz.",409);
    const ins=await sql`UPDATE delegation_members SET checked_in_at=COALESCE(checked_in_at,now()) WHERE id=${id} RETURNING checked_in_at`;
    return Response.json({checkedIn:true,alreadyCheckedIn: Boolean(row.checked_in_at),checkedInAt:ins[0]?.checked_in_at});
  } catch(error){console.error("Delegation check-in failed",error);return jsonError("Giriş kaydedilemedi.",500);}
}
