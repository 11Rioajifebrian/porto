import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

/** IP klien di-hash (tidak pernah disimpan mentah). */
export async function clientFingerprint() {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return createHash("sha256")
    .update(`${ip}:${process.env.SESSION_SECRET ?? "raf"}`)
    .digest("hex")
    .slice(0, 32);
}

const BOT_PATTERN = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget/i;
export async function isLikelyBot() {
  const ua = (await headers()).get("user-agent") ?? "";
  return !ua || BOT_PATTERN.test(ua);
}
