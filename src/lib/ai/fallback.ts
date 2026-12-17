import "server-only";
import { streamText, convertToModelMessages, type UIMessage } from "ai";
import { google } from "@ai-sdk/google";
import { rateLimit } from "../rate-limit";

/** Urutan model; berpindah otomatis bila model terkena rate limit / overload. */
const MODELS = [
  { model: "gemini-3.5-flash", label: "Gemini 3.5 Flash" },
  { model: "gemini-3.1-flash-lite", label: "Gemini 3.1 Flash Lite" },
  { model: "gemini-3-flash", label: "Gemini 3 Flash" },
  { model: "gemini-2.5-flash", label: "Gemini 2.5 Flash" },
  { model: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash Lite" },
];

const MAX_MESSAGES = 16;
const MAX_CHARS_PER_MESSAGE = 2000;
const MAX_TOTAL_CHARS = 12000;

/* eslint-disable @typescript-eslint/no-explicit-any */
function isRetryableError(error: any): boolean {
  const statusCode = error?.statusCode ?? error?.status ?? error?.lastError?.statusCode ?? error?.lastError?.status;
  const msg = [error?.message ?? "", error?.lastError?.message ?? "", error?.cause?.message ?? ""].join(" ").toLowerCase();
  return (
    [429, 503].includes(Number(statusCode)) ||
    ["rate limit", "quota", "resource exhausted", "too many requests", "high demand", "unavailable", "no output generated"].some((s) =>
      msg.includes(s),
    )
  );
}

const json = (status: number, error: string) =>
  new Response(JSON.stringify({ error }), { status, headers: { "Content-Type": "application/json" } });

function validate(body: unknown): UIMessage[] | null {
  const messages = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(messages) || messages.length === 0) return null;
  const recent = messages.slice(-MAX_MESSAGES) as UIMessage[];
  let total = 0;
  for (const m of recent) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || !Array.isArray(m.parts)) return null;
    for (const p of m.parts) {
      if (p.type !== "text") continue;
      const len = (p as { text?: string }).text?.length ?? 0;
      if (len > MAX_CHARS_PER_MESSAGE * (m.role === "assistant" ? 4 : 1)) return null;
      total += len;
    }
  }
  return total > MAX_TOTAL_CHARS * 2 ? null : recent;
}

export async function handleChat(req: Request, opts: { bucket: string; system: string | (() => Promise<string>) }) {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) return json(503, "AI belum dikonfigurasi.");

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json(400, "Payload tidak valid.");
  }
  const messages = validate(body);
  if (!messages) return json(400, "Pesan tidak valid atau terlalu panjang.");

  const limit = await rateLimit(opts.bucket, 20, 10 * 60);
  if (!limit.ok) return json(429, "Terlalu banyak pesan. Coba lagi dalam beberapa menit.");

  try {
    const system = typeof opts.system === "string" ? opts.system : await opts.system();
    const modelMessages = await convertToModelMessages(messages);
    let lastError: any = null;

    for (const { model, label } of MODELS) {
      try {
        const result = streamText({ model: google(model), system, messages: modelMessages, maxRetries: 0 });
        await result.response;
        return result.toUIMessageStreamResponse();
      } catch (error: any) {
        lastError = error;
        // Hanya metadata error yang dicatat — isi pesan pengunjung tidak pernah di-log.
        console.warn(`[ai:${opts.bucket}] ${label} failed [${error?.statusCode ?? error?.name ?? "unknown"}]`);
        if (!isRetryableError(error)) throw error;
      }
    }
    console.error(`[ai:${opts.bucket}] all models failed:`, lastError?.message?.slice(0, 120));
    return json(503, "Semua model AI sedang tidak tersedia, coba lagi nanti.");
  } catch (error: any) {
    console.error(`[ai:${opts.bucket}] error:`, error?.message?.slice(0, 160));
    return json(500, "Terjadi kesalahan server.");
  }
}
