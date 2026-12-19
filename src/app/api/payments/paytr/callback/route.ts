import { createHmac, timingSafeEqual } from "node:crypto";
import { getSql } from "@/lib/db";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const key=process.env.PAYTR_MERCHANT_KEY, salt=process.env.PAYTR_MERCHANT_SALT;
  if(!key||!salt) return new Response("Configuration error",{status:503});
  try {
    const form=await request.formData();
    const oid=String(form.get("merchant_oid")??""), status=String(form.get("status")??""), total=String(form.get("total_amount")??""), supplied=String(form.get("hash")??"");
    if(!/^[A-Za-z0-9]{8,64}$/.test(oid)||!/^\d+$/.test(total)||!supplied) return new Response("Bad request",{status:400});
    const expected=createHmac("sha256",key).update(oid+salt+status+total).digest("base64");
    const a=Buffer.from(expected), b=Buffer.from(supplied);
    if(a.length!==b.length||!timingSafeEqual(a,b)) return new Response("Invalid hash",{status:400});
    const sql=getSql();
    const orders=await sql`SELECT application_id,amount_kurus,status FROM payment_orders WHERE merchant_oid=${oid} LIMIT 1`;
    if(!orders.length) return new Response("Unknown order",{status:404});
    const order=orders[0];
    if(status==="success" && Number(total)>=Number(order.amount_kurus)) {
      await sql`UPDATE payment_orders SET status='paid', updated_at=now() WHERE merchant_oid=${oid} AND status='pending'`;
      await sql`UPDATE applications SET payment_status='paid' WHERE id=${order.application_id} AND status='accepted'`;
    } else if(status==="failed" && order.status==="pending") {
      await sql`UPDATE payment_orders SET status='failed', updated_at=now() WHERE merchant_oid=${oid} AND status='pending'`;
    }
    return new Response("OK",{headers:{"Content-Type":"text/plain; charset=utf-8"}});
  } catch(error) { console.error("PayTR callback failed",error); return new Response("Callback error",{status:500}); }
}
