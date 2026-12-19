import { createHash } from "node:crypto";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { isSameOrigin } from "@/lib/admin-auth";
const schema=z.object({token:z.string().regex(/^[a-f0-9]{64}$/)});
export async function POST(request:Request){
  if(!isSameOrigin(request))return Response.json({error:"İstek doğrulanamadı."},{status:403});
  const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return Response.json({error:"Takip kodu geçersiz."},{status:400});
  try{
    const sql=getSql();const hash=createHash("sha256").update(parsed.data.token).digest("hex");
    const result=await sql`UPDATE applications SET payment_status='pending' WHERE tracking_token_hash=${hash} AND status='accepted' AND department IN ('DELEGE','DELEGASYON') AND payment_status='unpaid' RETURNING id`;
    if(result.length)return Response.json({submitted:true});
    const exists=await sql`SELECT status,payment_status FROM applications WHERE tracking_token_hash=${hash} LIMIT 1`;
    if(!exists.length)return Response.json({error:"Başvuru bulunamadı."},{status:404});
    if(exists[0].payment_status==='pending')return Response.json({submitted:true,alreadySubmitted:true});
    if(exists[0].payment_status==='paid')return Response.json({error:"Ödemeniz doğrulanmış."},{status:409});
    return Response.json({error:"Ödeme bildirimi yalnızca kabul edilmiş delege başvuruları için yapılabilir."},{status:409});
  }catch(error){console.error("Transfer notice failed",error);return Response.json({error:"Bildirim kaydedilemedi."},{status:500});}
}
