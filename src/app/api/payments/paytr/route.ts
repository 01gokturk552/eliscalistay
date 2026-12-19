import { createHash, createHmac, randomBytes } from "node:crypto";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { isSameOrigin } from "@/lib/admin-auth";

const inputSchema = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/), phone: z.string().trim().min(10).max(20), address: z.string().trim().min(8).max(400) });
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "İstek doğrulanamadı." }, { status: 403 });
  const parsed = inputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Telefon ve adres bilgilerini kontrol edin." }, { status: 400 });
  const { PAYTR_MERCHANT_ID: merchantId, PAYTR_MERCHANT_KEY: merchantKey, PAYTR_MERCHANT_SALT: merchantSalt } = process.env;
  if (!merchantId || !merchantKey || !merchantSalt) return Response.json({ error: "Ödeme altyapısı henüz etkinleştirilmedi." }, { status: 503 });
  try {
    const sql = getSql();
    const hash = createHash("sha256").update(parsed.data.token).digest("hex");
    const found = await sql`SELECT id, full_name, email, department, status, payment_status FROM applications WHERE tracking_token_hash = ${hash} LIMIT 1`;
    if (!found.length) return Response.json({ error: "Başvuru bulunamadı." }, { status: 404 });
    const app = found[0];
    if (app.status !== "accepted" || !["DELEGE", "DELEGASYON"].includes(String(app.department))) return Response.json({ error: "Ödeme yalnızca kabul edilen delege başvurularında açılır." }, { status: 409 });
    if (app.payment_status === "paid") return Response.json({ error: "Bu başvurunun ödemesi zaten doğrulandı." }, { status: 409 });
    const settings = await sql`SELECT delegate_fee, delegation_fee, payment_deadline FROM event_settings WHERE id=1`;
    const todayInTurkey = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
    if (settings[0]?.payment_deadline && String(settings[0].payment_deadline).slice(0, 10) < todayInTurkey) return Response.json({ error: "Ödeme süresi sona erdi." }, { status: 409 });
    const amountKurus = Number(app.department === "DELEGASYON" ? settings[0]?.delegation_fee : settings[0]?.delegate_fee) * 100;
    if (!Number.isSafeInteger(amountKurus) || amountKurus <= 0) return Response.json({ error: "Ücret ayarları geçerli değil." }, { status: 503 });
    const prior = await sql`SELECT merchant_oid FROM payment_orders WHERE application_id=${app.id} AND status='pending' ORDER BY created_at DESC LIMIT 1`;
    const oid = prior.length ? String(prior[0].merchant_oid) : `ELIS${Date.now()}${randomBytes(6).toString("hex")}`;
    if (!prior.length) await sql`INSERT INTO payment_orders (merchant_oid, application_id, amount_kurus) VALUES (${oid},${app.id},${amountKurus})`;
    const basket = Buffer.from(JSON.stringify([[app.department === "DELEGASYON" ? "ELİS Çalıştayı delegasyon ücreti" : "ELİS Çalıştayı delege ücreti", (amountKurus / 100).toFixed(2), 1]])).toString("base64");
    const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
    if (!ip || ip.length > 39) return Response.json({ error: "Ödeme için IP doğrulanamadı." }, { status: 400 });
    const testMode = process.env.PAYTR_TEST_MODE === "0" ? "0" : "1";
    const noInstallment = "1", maxInstallment = "0", currency = "TL", amount = String(amountKurus);
    const signed = `${merchantId}${ip}${oid}${app.email}${amount}${basket}${noInstallment}${maxInstallment}${currency}${testMode}`;
    const paytrToken = createHmac("sha256", merchantKey).update(signed + merchantSalt).digest("base64");
    const form = new URLSearchParams({ merchant_id: merchantId, user_ip: ip, merchant_oid: oid, email: String(app.email), payment_amount: amount, paytr_token: paytrToken, user_basket: basket, debug_on: "0", no_installment: noInstallment, max_installment: maxInstallment, user_name: String(app.full_name).slice(0,60), user_address: parsed.data.address, user_phone: parsed.data.phone, merchant_ok_url: `${new URL(request.url).origin}/odeme/sonuc`, merchant_fail_url: `${new URL(request.url).origin}/odeme/sonuc`, timeout_limit: "30", currency, test_mode: testMode, lang: "tr" });
    const response = await fetch("https://www.paytr.com/odeme/api/get-token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: form, cache: "no-store" });
    const result = await response.json() as { status?: string; token?: string };
    if (!response.ok || result.status !== "success" || !result.token) return Response.json({ error: "PayTR ödeme formu oluşturulamadı. Lütfen daha sonra tekrar deneyin." }, { status: 502 });
    return Response.json({ iframeUrl: `https://www.paytr.com/odeme/guvenli/${encodeURIComponent(result.token)}` });
  } catch (error) { console.error("PayTR initialization failed", error); return Response.json({ error: "Ödeme başlatılamadı." }, { status: 500 }); }
}
