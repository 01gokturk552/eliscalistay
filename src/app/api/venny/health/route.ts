import { getSql } from "@/lib/db";
import { isVennyConfigured, verifyVennyApiKey } from "@/lib/venny-auth";

export async function GET(request: Request) {
  if (!isVennyConfigured()) {
    return Response.json(
      {
        connected: false,
        site: "elis-calistay-2027",
        message: "Venny Studio API anahtarı (VENNY_STUDIO_API_KEY) henüz tanımlanmadı.",
      },
      { status: 200 },
    );
  }

  if (!verifyVennyApiKey(request)) {
    return Response.json({ error: "Geçersiz Venny Studio API anahtarı." }, { status: 401 });
  }

  try {
    const sql = getSql();
    const [apps, comms, ann, users] = await Promise.all([
      sql`SELECT count(*)::int AS cnt FROM applications`,
      sql`SELECT count(*)::int AS cnt FROM commissions`,
      sql`SELECT count(*)::int AS cnt FROM announcements`,
      sql`SELECT count(*)::int AS cnt FROM auth_users`,
    ]);

    return Response.json({
      connected: true,
      site: "elis-calistay-2027",
      parentPlatform: "Venny Studio",
      status: "healthy",
      stats: {
        applications: Number((apps[0] as Record<string, unknown>)?.cnt || 0),
        committees: Number((comms[0] as Record<string, unknown>)?.cnt || 0),
        announcements: Number((ann[0] as Record<string, unknown>)?.cnt || 0),
        users: Number((users[0] as Record<string, unknown>)?.cnt || 0),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Venny health error:", err);
    return Response.json({ connected: true, status: "degraded" }, { status: 500 });
  }
}
