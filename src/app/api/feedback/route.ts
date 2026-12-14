import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, feedbackType, content, rating } = body;

    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: "İçerik alanı zorunludur." }, { status: 400 });
    }

    if (!feedbackType || !["criticism", "suggestion", "idea", "other"].includes(feedbackType)) {
      return NextResponse.json({ error: "Geçersiz geri bildirim türü." }, { status: 400 });
    }

    if (rating !== null && (rating < 1 || rating > 5)) {
      return NextResponse.json({ error: "Puan 1-5 arasında olmalıdır." }, { status: 400 });
    }

    const sql = neon(process.env.DATABASE_URL!);

    await sql`
      INSERT INTO feedback (name, email, feedback_type, content, rating)
      VALUES (${name || ''}, ${email || ''}, ${feedbackType}, ${content}, ${rating})
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error saving feedback:", error);
    return NextResponse.json({ error: "Geri bildirim kaydedilemedi." }, { status: 500 });
  }
}
