"use server";

import { updateTag } from "next/cache";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { ContactMessage } from "@/models/ContactMessage";
import { Feedback } from "@/models/Feedback";
import { rateLimit } from "@/lib/rate-limit";
import { contactSchema, feedbackSchema, fail, str } from "@/lib/validation";
import { TAGS } from "@/lib/data/public";
import type { ActionState } from "@/lib/types";

const MIN_FILL_MS = 2500;
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;

/** Bot cenderung mengisi field tersembunyi atau submit terlalu cepat. Balas "sukses" agar tidak memberi sinyal. */
function looksAutomated(form: FormData) {
  if (str(form.get("company"))) return true;
  // `t` diisi JavaScript saat form tampil; kosong/0 berarti klien tanpa JS (umumnya bot) → anggap otomatis.
  const t = Number(str(form.get("t")));
  if (!Number.isFinite(t) || t <= 0) return true;
  const elapsed = Date.now() - t;
  return elapsed < MIN_FILL_MS || elapsed > MAX_FORM_AGE_MS;
}

export async function sendMessage(_prev: ActionState, form: FormData): Promise<ActionState> {
  const parsed = contactSchema.safeParse({
    name: str(form.get("name")),
    email: str(form.get("email")),
    subject: str(form.get("subject")),
    message: str(form.get("message")),
  });
  if (!parsed.success) return fail(parsed.error);
  if (looksAutomated(form)) return { ok: true, message: "Pesan terkirim." };
  if (!isDatabaseConfigured()) return { ok: false, message: "Layanan pesan belum dikonfigurasi. Silakan kirim email langsung." };

  const limit = await rateLimit("contact", 5, 60 * 60);
  if (!limit.ok) return { ok: false, message: "Terlalu banyak pesan dalam satu jam. Coba lagi nanti atau kirim email langsung." };

  try {
    await connectDB();
    await ContactMessage.create(parsed.data);
    return { ok: true, message: "Pesan terkirim. Terima kasih — saya akan membalas lewat email." };
  } catch (err) {
    console.error("[contact] save failed:", (err as Error).message);
    return { ok: false, message: "Pesan gagal dikirim karena gangguan server. Silakan coba lagi atau kirim email langsung." };
  }
}

export async function sendFeedback(_prev: ActionState, form: FormData): Promise<ActionState> {
  const parsed = feedbackSchema.safeParse({ name: str(form.get("name")), message: str(form.get("message")) });
  if (!parsed.success) return fail(parsed.error);
  if (looksAutomated(form)) return { ok: true, message: "Terima kasih atas masukannya!" };
  if (!isDatabaseConfigured()) return { ok: false, message: "Guestbook belum dikonfigurasi." };

  const limit = await rateLimit("feedback", 3, 10 * 60);
  if (!limit.ok) return { ok: false, message: "Terlalu banyak kiriman. Coba lagi beberapa menit lagi." };

  try {
    await connectDB();
    await Feedback.create({
      ...parsed.data,
      createdAt: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }),
      submittedAt: new Date(),
    });
    updateTag(TAGS.feedback);
    return { ok: true, message: "Terima kasih atas masukannya!" };
  } catch (err) {
    console.error("[feedback] save failed:", (err as Error).message);
    return { ok: false, message: "Gagal menyimpan. Silakan coba lagi." };
  }
}
