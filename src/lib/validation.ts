import { z } from "zod";
import {
  AVAILABILITY_STATUSES, LAB_CATEGORIES, LAB_STATUSES, PROJECT_STATUSES, TIMELINE_TYPES, type ActionState,
} from "./types";

const trimmed = (max: number) => z.string().trim().max(max, `Maksimal ${max} karakter`);
const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || v.startsWith("/") || /^https?:\/\//i.test(v), "Harus URL http(s) atau path diawali /");
const slug = z
  .string()
  .trim()
  .min(2, "Minimal 2 karakter")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Gunakan huruf kecil, angka, dan tanda hubung");

export const contactSchema = z.object({
  name: trimmed(80).min(2, "Nama minimal 2 karakter"),
  email: z.email("Format email tidak valid").max(160),
  subject: trimmed(140),
  message: trimmed(4000).min(10, "Pesan minimal 10 karakter"),
});

export const feedbackSchema = z.object({
  name: trimmed(60).min(2, "Nama minimal 2 karakter"),
  message: trimmed(600).min(3, "Pesan terlalu pendek"),
});

export const loginSchema = z.object({
  email: z.email("Email tidak valid").max(160),
  password: z.string().min(1, "Password wajib diisi").max(200),
});

export const projectSchema = z.object({
  slug,
  title: trimmed(120).min(2),
  category: trimmed(60),
  year: trimmed(20),
  summary: trimmed(600),
  tech: z.array(trimmed(40)).max(20),
  thumbnail: optionalUrl,
  status: z.enum(PROJECT_STATUSES),
  featured: z.boolean(),
  published: z.boolean(),
  order: z.coerce.number().int().min(0).max(9999),
  repo: optionalUrl,
  demo: optionalUrl,
  gallery: z.array(z.object({ src: optionalUrl, caption: trimmed(200) })).max(24),
  caseStudy: z.record(z.string(), trimmed(20000)),
});

export const articleSchema = z.object({
  slug,
  title: trimmed(160).min(2),
  excerpt: trimmed(400),
  content: z.string().max(100_000),
  category: trimmed(60).min(1),
  tags: z.array(trimmed(30)).max(12),
  coverImage: optionalUrl,
  published: z.boolean(),
});

export const skillSchema = z.object({
  name: trimmed(40).min(1),
  category: trimmed(40).min(1),
  level: z.coerce.number().int().min(0).max(100),
  order: z.coerce.number().int().min(0).max(9999),
  featured: z.boolean(),
});

export const timelineSchema = z.object({
  type: z.enum(TIMELINE_TYPES),
  title: trimmed(160).min(2),
  org: trimmed(160),
  location: trimmed(120),
  start: trimmed(20),
  end: trimmed(20),
  description: trimmed(2000),
  link: optionalUrl,
  order: z.coerce.number().int().min(0).max(9999),
});

export const labSchema = z.object({
  code: trimmed(12).min(1),
  slug,
  title: trimmed(120).min(2),
  category: z.enum(LAB_CATEGORIES),
  summary: trimmed(600),
  tech: z.array(trimmed(40)).max(12),
  status: z.enum(LAB_STATUSES),
  link: optionalUrl,
  repo: optionalUrl,
  date: trimmed(20),
  published: z.boolean(),
});

export const settingsSchema = z.object({
  availabilityStatus: z.enum(AVAILABILITY_STATUSES),
  availabilityLabel: trimmed(80),
  availabilityNote: trimmed(240),
  name: trimmed(80).min(2),
  role: trimmed(80),
  headline: trimmed(160),
  intro: trimmed(600),
  location: trimmed(80),
  email: z.union([z.email(), z.literal("")]),
  github: optionalUrl,
  linkedin: optionalUrl,
  instagram: optionalUrl,
  whatsapp: z.string().trim().regex(/^\d{0,16}$/, "Hanya angka, awali dengan 62"),
  resumeSummary: trimmed(1500),
  resumePdfUrl: optionalUrl,
});

export function fail(error: z.ZodError, message = "Periksa kembali isian yang ditandai."): ActionState {
  return { ok: false, message, fieldErrors: z.flattenError(error).fieldErrors as Record<string, string[]> };
}

export const bool = (v: FormDataEntryValue | null) => v === "on" || v === "true";
export const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");
