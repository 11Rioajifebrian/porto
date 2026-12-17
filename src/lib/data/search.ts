import "server-only";
import { PAGES } from "../site";
import { getArticles, getLab, getProjects, getSkills } from "./public";

export type SearchType = "page" | "project" | "article" | "skill" | "lab";
export interface SearchItem {
  type: SearchType;
  title: string;
  href: string;
  description: string;
  keywords: string;
}

export async function buildSearchIndex(): Promise<SearchItem[]> {
  const [projects, articles, skills, lab] = await Promise.all([getProjects(), getArticles(), getSkills(), getLab()]);
  return [
    ...PAGES.map((p) => ({ type: "page" as const, title: p.label, href: p.href, description: p.description, keywords: "" })),
    ...projects.map((p) => ({
      type: "project" as const,
      title: p.title,
      href: `/projects/${p.slug}`,
      description: p.summary,
      keywords: [p.category, p.year, ...p.tech].join(" "),
    })),
    ...articles.map((a) => ({
      type: "article" as const,
      title: a.title,
      href: `/journal/${a.slug}`,
      description: a.excerpt,
      keywords: [a.category, ...a.tags].join(" "),
    })),
    ...skills.map((s) => ({
      type: "skill" as const,
      title: s.name,
      href: `/projects?tech=${encodeURIComponent(s.name)}`,
      description: `${s.category} — lihat proyek yang memakai ${s.name}`,
      keywords: s.category,
    })),
    ...lab.map((l) => ({
      type: "lab" as const,
      title: l.title,
      href: l.link && l.link.startsWith("/") ? l.link : `/lab#${l.slug}`,
      description: l.summary,
      keywords: [l.code, l.category, ...l.tech].join(" "),
    })),
  ];
}
