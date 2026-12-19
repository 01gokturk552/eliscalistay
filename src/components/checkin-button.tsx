"use client";
import { useState } from "react";
export default function CheckInButton({ applicationId, alreadyCheckedIn, endpoint }: { applicationId: string; alreadyCheckedIn: boolean; endpoint?: string }) {
  const [checkedIn,setCheckedIn]=useState(alreadyCheckedIn); const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
  async function checkIn() { setBusy(true); try { const response=await fetch(endpoint ?? `/api/admin/applications/${applicationId}/checkin`,{method:"POST"}); const data=await response.json(); if(!response.ok) throw new Error(data.error||"Giriş kaydedilemedi."); setCheckedIn(true); setMessage(data.alreadyCheckedIn?"Bu QR kod daha önce giriş için kullanılmış.":"Katılımcı girişi kaydedildi."); } catch(e) { setMessage(e instanceof Error?e.message:"Giriş kaydedilemedi."); } finally { setBusy(false); } }
  return <div className="checkin-box"><button className="button button-dark" disabled={busy||checkedIn} onClick={()=>void checkIn()}>{busy?"Kaydediliyor…":checkedIn?"Giriş kaydedildi":"Girişi kaydet"}</button>{message&&<p role="status">{message}</p>}</div>;
}
