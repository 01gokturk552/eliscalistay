import { destroyAuthSession } from "@/lib/custom-auth";

export async function POST() {
  await destroyAuthSession();
  return Response.json({ ok: true });
}
