import type { Metadata } from "next";
import { createHash } from "node:crypto";
import { notFound } from "next/navigation";
import Link from "next/link";
import CheckInButton from "@/components/checkin-button";
import { getPanelAccess } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Katılımcı yaka kartı | ELİS Çalıştayı", robots: { index: false, follow: false } };
export default async function ParticipantBadgePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{64}$/i.test(token)) notFound();
  const hash = createHash("sha256").update(token).digest("hex");
  let rows;
  try { const sql=getSql(); rows=await sql`SELECT id, full_name, department, status, checked_in_at FROM applications WHERE tracking_token_hash = ${hash} LIMIT 1`; } catch(error) { console.error("Badge verification unavailable.",error); notFound(); }
  if(!rows.length) notFound();
  const person=rows[0]; const access=await getPanelAccess(); const staffCanCheckIn=access.ok&&(access.canManageContent||access.canReviewApplications);
  return <main className="participant-badge-page"><article className="participant-badge"><p>ELİS ÇALIŞTAYI 2027</p><h1>{String(person.full_name)}</h1><p>{String(person.department)}</p><strong>{String(person.status)==="accepted"?"Kabul edildi":String(person.status)==="reviewing"?"Değerlendiriliyor":String(person.status)==="rejected"?"Olumsuz sonuçlandı":"Başvuru alındı"}</strong><small>23–25 Haziran 2027</small>{person.checked_in_at&&<small>Giriş kaydedildi</small>}{staffCanCheckIn&&person.status==="accepted"&&<CheckInButton applicationId={String(person.id)} alreadyCheckedIn={Boolean(person.checked_in_at)}/>}<Link href="/">ELİS ÇALIŞTAYI</Link></article></main>;
}
