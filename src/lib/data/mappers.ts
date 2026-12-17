import type { ArticleDTO, FeedbackDTO, LabDTO, MessageDTO, ProjectDTO, SettingsDTO, SkillDTO, TimelineDTO } from "../types";
import { readingTime } from "../utils";
import { DEFAULT_SETTINGS } from "../content/seed";

/* eslint-disable @typescript-eslint/no-explicit-any */
const iso = (d: any) => (d ? new Date(d).toISOString() : "");
const id = (d: any) => String(d?._id ?? d?.slug ?? d?.name ?? "");

export function toProject(d: any): ProjectDTO {
  const cs = d.caseStudy ?? {};
  return {
    id: id(d),
    slug: d.slug,
    title: d.title,
    category: d.category ?? "",
    year: d.year ?? "",
    summary: d.summary ?? "",
    tech: d.tech ?? [],
    thumbnail: d.thumbnail ?? "",
    gallery: (d.gallery ?? []).map((g: any) => ({ src: g.src ?? "", caption: g.caption ?? "" })),
    status: d.status ?? "unspecified",
    featured: Boolean(d.featured),
    order: d.order ?? 100,
    links: { repo: d.links?.repo ?? "", demo: d.links?.demo ?? "" },
    caseStudy: Object.fromEntries(Object.entries(cs).filter(([, v]) => typeof v === "string" && v.trim())),
    published: d.published !== false,
    updatedAt: iso(d.updatedAt),
  };
}

export function toArticle(d: any): ArticleDTO {
  return {
    id: id(d),
    slug: d.slug,
    title: d.title,
    excerpt: d.excerpt ?? "",
    content: d.content ?? "",
    category: d.category ?? "General",
    tags: d.tags ?? [],
    coverImage: d.coverImage ?? "",
    published: Boolean(d.published),
    publishedAt: d.publishedAt ? iso(d.publishedAt) : null,
    readingTime: readingTime(d.content ?? ""),
    updatedAt: iso(d.updatedAt),
  };
}

export const toSkill = (d: any): SkillDTO => ({
  id: id(d), name: d.name, category: d.category, level: d.level ?? 0, order: d.order ?? 100, featured: Boolean(d.featured),
});

export const toTimeline = (d: any): TimelineDTO => ({
  id: id(d), type: d.type, title: d.title, org: d.org ?? "", location: d.location ?? "",
  start: d.start ?? "", end: d.end ?? "", description: d.description ?? "", link: d.link ?? "", order: d.order ?? 100,
});

export const toLab = (d: any): LabDTO => ({
  id: id(d), code: d.code, slug: d.slug, title: d.title, category: d.category, summary: d.summary ?? "",
  tech: d.tech ?? [], status: d.status ?? "prototype", link: d.link ?? "", repo: d.repo ?? "", date: d.date ?? "",
  published: d.published !== false,
});

export const toMessage = (d: any): MessageDTO => ({
  id: id(d), name: d.name, email: d.email, subject: d.subject ?? "", message: d.message, status: d.status,
  createdAt: iso(d.createdAt),
});

export const toFeedback = (d: any): FeedbackDTO => ({
  id: id(d),
  name: d.name,
  message: d.message,
  // data lama: createdAt string id-ID; data baru: submittedAt Date
  date: typeof d.createdAt === "string" && d.createdAt ? d.createdAt : iso(d.submittedAt),
  hidden: Boolean(d.hidden),
});

export function toSettings(d: any): SettingsDTO {
  const def = DEFAULT_SETTINGS;
  if (!d) return def;
  const p = d.profile ?? {};
  const s = p.socials ?? {};
  return {
    availability: {
      status: d.availability?.status ?? def.availability.status,
      label: d.availability?.label ?? def.availability.label,
      note: d.availability?.note ?? "",
      updatedAt: d.availability?.updatedAt ? iso(d.availability.updatedAt) : null,
    },
    profile: {
      name: p.name || def.profile.name,
      role: p.role ?? def.profile.role,
      headline: p.headline || def.profile.headline,
      intro: p.intro ?? def.profile.intro,
      location: p.location ?? def.profile.location,
      email: p.email ?? def.profile.email,
      socials: {
        github: s.github ?? "", linkedin: s.linkedin ?? "", instagram: s.instagram ?? "", whatsapp: s.whatsapp ?? "",
      },
    },
    resume: { summary: d.resume?.summary ?? "", pdfUrl: d.resume?.pdfUrl ?? "" },
  };
}
