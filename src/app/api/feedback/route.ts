import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { Feedback } from "@/models/Feedback";
import { feedbackSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { getPublicFeedback, TAGS } from "@/lib/data/public";
import { z } from "zod";

// Endpoint lama dipertahankan untuk kompatibilitas; UI kini memakai Server Action di /contact.
export async function GET() {
  try {
    return NextResponse.json(await getPublicFeedback());
  } catch (error) {
    console.error("[feedback] read failed:", (error as Error).message);
    return NextResponse.json({ error: "Gagal mengambil data" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "Belum dikonfigurasi" }, { status: 503 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Payload tidak valid" }, { status: 400 });
  }
  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Nama dan pesan wajib diisi", fields: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  }
  const limit = await rateLimit("feedback", 3, 10 * 60);
  if (!limit.ok) return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });

  try {
    await connectDB();
    const doc = await Feedback.create({
      ...parsed.data,
      createdAt: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }),
      submittedAt: new Date(),
    });
    revalidateTag(TAGS.feedback, "max");
    return NextResponse.json({ success: true, data: { id: String(doc._id), name: doc.name, message: doc.message } });
  } catch (error) {
    console.error("[feedback] save failed:", (error as Error).message);
    return NextResponse.json({ error: "Gagal menyimpan data" }, { status: 500 });
  }
}
