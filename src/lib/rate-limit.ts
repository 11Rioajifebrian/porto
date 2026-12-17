import "server-only";
import { connectDB, isDatabaseConfigured } from "./db";
import { RateLimit } from "@/models/RateLimit";
import { clientFingerprint } from "./request";

/**
 * Fixed-window rate limit yang disimpan di MongoDB (bekerja di serverless, tidak bergantung memori instance).
 * Gagal terbuka (fail-open) bila database tidak tersedia agar situs tidak ikut mati.
 */
export async function rateLimit(bucket: string, limit: number, windowSeconds: number) {
  if (!isDatabaseConfigured()) return { ok: true, remaining: limit };
  try {
    await connectDB();
    const id = await clientFingerprint();
    const windowStart = Math.floor(Date.now() / 1000 / windowSeconds) * windowSeconds;
    const doc = await RateLimit.findOneAndUpdate(
      { key: `${bucket}:${id}:${windowStart}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((windowStart + windowSeconds) * 1000) } },
      { upsert: true, returnDocument: "after" },
    ).lean();
    const count = doc?.count ?? 1;
    return { ok: count <= limit, remaining: Math.max(0, limit - count) };
  } catch (err) {
    console.error("[rate-limit] unavailable:", (err as Error).message);
    return { ok: true, remaining: limit };
  }
}
