import type { Metadata } from "next";
import { createHash } from "node:crypto";
import { notFound } from "next/navigation";
import Link from "next/link";
import CheckInButton from "@/components/checkin-button";
import { getPanelAccess } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Katılımcı yaka kartı | ELİS Çalıştay", robots: { index: false, follow: false } };
export default async function ParticipantBadgePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const sql=getSql(); let person: Record<string,unknown>|undefined; let member=false;
  try {
    if (/^[a-f0-9]{64}$/i.test(token)) {
      const hash=createHash("sha256").update(token).digest("hex"); const rows=await sql`SELECT id, full_name, department, status, payment_status, checked_in_at FROM applications WHERE tracking_token_hash=${hash} LIMIT 1`;
      if(rows.length && rows[0].status==="accepted" && ["paid","not_required"].includes(String(rows[0].payment_status))) person=rows[0] as Record<string,unknown>;
    } else if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(token)) {
      const rows=await sql`SELECT m.id,m.full_name,a.department,a.status,a.payment_status,m.checked_in_at FROM delegation_members m JOIN applications a ON a.id=m.application_id WHERE m.id=${token} AND a.status='accepted' AND a.payment_status IN ('paid','not_required') LIMIT 1`;
      if(rows.length){person=rows[0] as Record<string,unknown>;member=true;}
    }
  } catch(error) { console.error("Badge verification unavailable.",error); notFound(); }
  if(!person) notFound();
  const access=await getPanelAccess(); const staffCanCheckIn=access.ok&&(access.canManageContent||access.canReviewApplications);
  return <main className="participant-badge-page"><article className="participant-badge"><p>ELİS “SORGULAMA” ÇALIŞTAYI 2027</p><h1>{String(person.full_name)}</h1><p>{String(person.department)}</p><strong>Kabul edildi · Ödeme doğrulandı</strong><small>23–25 Haziran 2027</small>{Boolean(person.checked_in_at)&&<small>Giriş kaydedildi</small>}{staffCanCheckIn&&(member?<CheckInButton applicationId={String(person.id)} endpoint={`/api/admin/delegation-members/${String(person.id)}/checkin`} alreadyCheckedIn={Boolean(person.checked_in_at)}/>:<CheckInButton applicationId={String(person.id)} alreadyCheckedIn={Boolean(person.checked_in_at)}/>)}<Link href="/">ELİS ÇALIŞTAY</Link></article></main>;
}
