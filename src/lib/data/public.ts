import "server-only";
import { unstable_cache } from "next/cache";
import { connectDB, isDatabaseConfigured } from "../db";
import { Project } from "@/models/Project";
import { Article } from "@/models/Article";
import { Skill } from "@/models/Skill";
import { TimelineEntry } from "@/models/TimelineEntry";
import { LabEntry } from "@/models/LabEntry";
import { SiteSettings } from "@/models/SiteSettings";
import { Feedback } from "@/models/Feedback";
import { DEFAULT_SETTINGS, SEED_LAB, SEED_PROJECTS, SEED_SKILLS, SEED_TIMELINE } from "../content/seed";
import { toArticle, toFeedback, toLab, toProject, toSettings, toSkill, toTimeline } from "./mappers";
import type { ArticleDTO, ProjectDTO } from "../types";

export const TAGS = {
  projects: "projects",
  articles: "articles",
  skills: "skills",
  timeline: "timeline",
  lab: "lab",
  settings: "settings",
  feedback: "feedback",
} as const;

const REVALIDATE = 3600;

/**
 * Tanpa MONGODB_URI (mis. preview build) situs tetap bisa dirender dari data seed.
 * Dengan database, error dilempar (tidak di-cache) sehingga ISR tetap menyajikan versi terakhir yang valid.
 */
async function withDb<T>(fallback: () => T, run: () => Promise<T>): Promise<T> {
  if (!isDatabaseConfigured()) return fallback();
  await connectDB();
  return run();
}

export const getProjects = unstable_cache(
  () =>
    withDb(
      () => SEED_PROJECTS.map((p) => toProject(p)),
      async () => (await Project.find({ published: true }).sort({ order: 1, createdAt: -1 }).lean()).map(toProject),
    ),
  ["projects:list"],
  { tags: [TAGS.projects], revalidate: REVALIDATE },
);

export async function getProject(slug: string): Promise<ProjectDTO | null> {
  const all = await getProjects();
  return all.find((p) => p.slug === slug) ?? null;
}

const getArticlesFull = unstable_cache(
  () =>
    withDb(
      () => [] as ArticleDTO[],
      async () =>
        (await Article.find({ published: true }).sort({ publishedAt: -1 }).lean()).map(toArticle),
    ),
  ["articles:list"],
  { tags: [TAGS.articles], revalidate: REVALIDATE },
);

/** Daftar artikel tanpa isi lengkap (ringan untuk list & search). */
export async function getArticles() {
  return (await getArticlesFull()).map((a) => ({ ...a, content: "" }));
}

export async function getArticle(slug: string) {
  return (await getArticlesFull()).find((a) => a.slug === slug) ?? null;
}

export const getSkills = unstable_cache(
  () =>
    withDb(
      () => SEED_SKILLS.map(toSkill),
      async () => (await Skill.find({}).sort({ order: 1, name: 1 }).lean()).map(toSkill),
    ),
  ["skills:list"],
  { tags: [TAGS.skills], revalidate: REVALIDATE },
);

export const getTimeline = unstable_cache(
  () =>
    withDb(
      () => SEED_TIMELINE.map(toTimeline),
      async () => (await TimelineEntry.find({}).sort({ order: 1, start: -1 }).lean()).map(toTimeline),
    ),
  ["timeline:list"],
  { tags: [TAGS.timeline], revalidate: REVALIDATE },
);

export const getLab = unstable_cache(
  () =>
    withDb(
      () => SEED_LAB.map(toLab),
      async () => (await LabEntry.find({ published: true }).sort({ code: 1 }).lean()).map(toLab),
    ),
  ["lab:list"],
  { tags: [TAGS.lab], revalidate: REVALIDATE },
);

export const getSettings = unstable_cache(
  () =>
    withDb(
      () => DEFAULT_SETTINGS,
      async () => toSettings(await SiteSettings.findOne({ key: "site" }).lean()),
    ),
  ["settings"],
  { tags: [TAGS.settings], revalidate: REVALIDATE },
);

export const getPublicFeedback = unstable_cache(
  () =>
    withDb(
      () => [],
      async () =>
        (await Feedback.find({ hidden: { $ne: true } }).sort({ _id: -1 }).limit(60).lean()).map(toFeedback),
    ),
  ["feedback:public"],
  { tags: [TAGS.feedback], revalidate: REVALIDATE },
);
