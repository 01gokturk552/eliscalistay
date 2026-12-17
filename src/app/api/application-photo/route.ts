import { put } from "@vercel/blob";
import { isSameOrigin } from "@/lib/admin-auth";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxSize = 8 * 1024 * 1024;

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "İstek kaynağı doğrulanamadı." }, { status: 403 });
  }

  try {
    const data = await request.formData();
    const file = data.get("file");
    if (!(file instanceof File) || !allowedTypes.has(file.type) || file.size > maxSize) {
      return Response.json({ error: "8 MB'a kadar JPEG, PNG veya WebP fotoğraf yükleyin." }, { status: 400 });
    }

    const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
    const blob = await put(`applications/${crypto.randomUUID()}.${extension}`, file, {
      access: "public",
      addRandomSuffix: true,
      contentType: file.type,
    });
    return Response.json({ url: blob.url }, { status: 201 });
  } catch (error) {
    console.error("Failed to store application photo.", error);
    return Response.json({ error: "Fotoğraf yüklenemedi." }, { status: 500 });
  }
}
