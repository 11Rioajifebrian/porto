// DTO yang aman dikirim ke Client Components (plain object, tanpa ObjectId/Date).

export const PROJECT_STATUSES = ["unspecified", "live", "in-progress", "completed", "archived", "concept"] as const;
export const PROJECT_STATUS_LABEL: Record<(typeof PROJECT_STATUSES)[number], string> = {
  unspecified: "",
  live: "Live",
  "in-progress": "In progress",
  completed: "Completed",
  archived: "Archived",
  concept: "Concept",
};
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const CASE_STUDY_FIELDS = [
  { key: "overview", label: "Project overview" },
  { key: "problem", label: "Problem statement" },
  { key: "objectives", label: "Objectives" },
  { key: "role", label: "My role" },
  { key: "approach", label: "Technical approach" },
  { key: "architecture", label: "System architecture" },
  { key: "process", label: "Development process" },
  { key: "challenges", label: "Key challenges" },
  { key: "solutions", label: "Solutions" },
  { key: "results", label: "Results" },
  { key: "lessons", label: "Lessons learned" },
] as const;
export type CaseStudyKey = (typeof CASE_STUDY_FIELDS)[number]["key"];
export type CaseStudy = Partial<Record<CaseStudyKey, string>>;

export interface ProjectDTO {
  id: string;
  slug: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  tech: string[];
  thumbnail: string;
  gallery: { src: string; caption: string }[];
  status: ProjectStatus;
  featured: boolean;
  order: number;
  links: { repo: string; demo: string };
  caseStudy: CaseStudy;
  published: boolean;
  updatedAt: string;
}

export interface ArticleDTO {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  coverImage: string;
  published: boolean;
  publishedAt: string | null;
  readingTime: number;
  updatedAt: string;
}

export const SKILL_CATEGORIES = ["Frontend", "Backend", "Mobile", "Database", "Infrastructure", "Tools"] as const;
export interface SkillDTO {
  id: string;
  name: string;
  category: string;
  level: number;
  order: number;
  featured: boolean;
}

export const TIMELINE_TYPES = ["education", "experience", "certification", "milestone"] as const;
export type TimelineType = (typeof TIMELINE_TYPES)[number];
export interface TimelineDTO {
  id: string;
  type: TimelineType;
  title: string;
  org: string;
  location: string;
  start: string;
  end: string;
  description: string;
  link: string;
  order: number;
}

export const LAB_CATEGORIES = [
  "Web Development",
  "Backend Development",
  "Database",
  "Networking",
  "Automation",
  "AI Exploration",
] as const;
export const LAB_STATUSES = ["prototype", "active", "archived"] as const;
export interface LabDTO {
  id: string;
  code: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  tech: string[];
  status: (typeof LAB_STATUSES)[number];
  link: string;
  repo: string;
  date: string;
  published: boolean;
}

export const AVAILABILITY_STATUSES = ["open", "limited", "closed"] as const;
export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];
export interface SettingsDTO {
  availability: { status: AvailabilityStatus; label: string; note: string; updatedAt: string | null };
  profile: {
    name: string;
    role: string;
    headline: string;
    intro: string;
    location: string;
    email: string;
    socials: { github: string; linkedin: string; instagram: string; whatsapp: string };
  };
  resume: { summary: string; pdfUrl: string };
}

export interface MessageDTO {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "new" | "read" | "archived";
  createdAt: string;
}

export interface FeedbackDTO {
  id: string;
  name: string;
  message: string;
  date: string;
  hidden: boolean;
}

export type ActionState =
  | { ok: true; message: string; fieldErrors?: undefined }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> }
  | null;
