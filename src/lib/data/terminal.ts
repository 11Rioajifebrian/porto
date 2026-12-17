import "server-only";
import { PAGES } from "../site";
import type { ProjectDTO, SettingsDTO, SkillDTO, TimelineDTO } from "../types";
import type { TerminalData } from "@/components/terminal/Terminal";
import { safeHref } from "../utils";

export function toTerminalData(
  settings: SettingsDTO,
  projects: ProjectDTO[],
  skills: SkillDTO[],
  timeline: TimelineDTO[],
): TerminalData {
  const s = settings.profile.socials;
  return {
    profile: {
      name: settings.profile.name,
      role: settings.profile.role,
      location: settings.profile.location,
      intro: settings.profile.intro,
      email: settings.profile.email,
      links: [
        { label: "GitHub", href: s.github },
        { label: "LinkedIn", href: s.linkedin },
        { label: "Instagram", href: s.instagram },
        { label: "WhatsApp", href: s.whatsapp ? `https://wa.me/${s.whatsapp}` : "" },
      ].filter((l) => safeHref(l.href)),
    },
    education: timeline
      .filter((t) => t.type === "education")
      .map((t) => ({ title: t.title, org: t.org, period: [t.start, t.end].filter(Boolean).join("–") })),
    projects: projects.map((p) => ({ slug: p.slug, title: p.title, category: p.category, year: p.year })),
    skills: skills.map((s) => ({ name: s.name, category: s.category })),
    pages: PAGES.filter((p) => p.href !== "/").map((p) => ({ label: p.label, href: p.href })),
  };
}
