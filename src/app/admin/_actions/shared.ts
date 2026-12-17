import "server-only";
import { verifySession } from "@/lib/dal";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import type { ActionState } from "@/lib/types";

/** Wajib di awal setiap server action admin. */
export async function guard() {
  await verifySession();
  if (!isDatabaseConfigured()) throw new Error("MONGODB_URI is not set");
  await connectDB();
}

export function dbError(err: unknown): ActionState {
  const e = err as { code?: number; keyValue?: Record<string, unknown>; message?: string };
  if (e?.code === 11000) {
    const field = Object.keys(e.keyValue ?? {})[0] ?? "slug";
    return { ok: false, message: "Nilai sudah dipakai entri lain.", fieldErrors: { [field]: ["Sudah dipakai — harus unik."] } };
  }
  console.error("[admin] db error:", e?.message);
  return { ok: false, message: "Gagal menyimpan karena kesalahan server." };
}
