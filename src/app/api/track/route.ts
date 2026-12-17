import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { AnalyticsDaily } from "@/models/AnalyticsDaily";
import { isLikelyBot } from "@/lib/request";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  kind: z.enum(["pageview", "outbound", "terminal", "search"]),
  key: z.string().trim().min(1).max(200),
});

function jakartaDay() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()); // YYYY-MM-DD
}

/** Analytics first-party: agregat harian, tanpa cookie, tanpa IP tersimpan. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  const { kind } = parsed.data;
  let key = parsed.data.key.toLowerCase();
  if (kind === "pageview") {
    if (!key.startsWith("/") || key.startsWith("/admin") || key.startsWith("/api")) return new NextResponse(null, { status: 204 });
    key = key.split("?")[0].replace(/\/+$/, "") || "/";
  }

  if (!isDatabaseConfigured() || (await isLikelyBot())) return new NextResponse(null, { status: 204 });
  const limit = await rateLimit("track", 120, 10 * 60);
  if (!limit.ok) return NextResponse.json({ ok: false }, { status: 429 });

  try {
    await connectDB();
    await AnalyticsDaily.updateOne({ day: jakartaDay(), kind, key }, { $inc: { count: 1 } }, { upsert: true });
  } catch (err) {
    console.error("[track] failed:", (err as Error).message);
  }
  return new NextResponse(null, { status: 204 });
}
