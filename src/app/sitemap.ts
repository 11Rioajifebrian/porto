import type { MetadataRoute } from "next";
import { getArticles, getProjects } from "@/lib/data/public";
import { PAGES, SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, articles] = await Promise.all([getProjects(), getArticles()]);
  const now = new Date();
  return [
    ...PAGES.map((p) => ({
      url: `${SITE_URL}${p.href === "/" ? "" : p.href}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: p.href === "/" ? 1 : 0.8,
    })),
    ...projects.map((p) => ({
      url: `${SITE_URL}/projects/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...articles.map((a) => ({
      url: `${SITE_URL}/journal/${a.slug}`,
      lastModified: new Date(a.updatedAt || a.publishedAt || now),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    { url: `${SITE_URL}/lab/curhat`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.3 },
  ];
}
