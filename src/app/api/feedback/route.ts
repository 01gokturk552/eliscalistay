import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { isSameOrigin } from "@/lib/admin-auth";

const feedbackSchema = z.object({
  name: z.string().trim().max(100).default(""),
  email: z.union([z.string().trim().email().max(254), z.literal("")]).default(""),
  feedbackType: z.enum(["criticism", "suggestion", "idea", "other", "contact", "partnership"]),
  content: z.string().trim().min(5).max(2000),
  rating: z.number().int().min(1).max(5).nullable().default(null),
  website: z.string().max(0).optional(),
});

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Lütfen alanları kontrol edip yeniden deneyin." }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ success: true });
  try {
    const { name, email, feedbackType, content, rating } = parsed.data;
    const sql = getSql();
    await sql`INSERT INTO feedback (name, email, feedback_type, content, rating) VALUES (${name}, ${email}, ${feedbackType}, ${content}, ${rating})`;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error saving feedback:", error);
    return NextResponse.json({ error: "Geri bildirim kaydedilemedi." }, { status: 500 });
  }
}
