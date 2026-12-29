import crypto from "node:crypto";

export function verifyVennyApiKey(request: Request): boolean {
  const configuredKey = process.env.VENNY_STUDIO_API_KEY;
  if (!configuredKey || configuredKey.length < 16) return false;

  const provided = request.headers.get("x-venny-api-key") || "";
  if (!provided) return false;

  const a = Buffer.from(configuredKey, "utf8");
  const b = Buffer.from(provided, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function isVennyConfigured(): boolean {
  return Boolean(process.env.VENNY_STUDIO_API_KEY && process.env.VENNY_STUDIO_API_KEY.length >= 16);
}
