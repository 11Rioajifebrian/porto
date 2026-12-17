import "server-only";
import { connectDB, isDatabaseConfigured } from "../db";
import { verifySession } from "../dal";
import { Project } from "@/models/Project";
import { Article } from "@/models/Article";
import { Skill } from "@/models/Skill";
import { TimelineEntry } from "@/models/TimelineEntry";
import { LabEntry } from "@/models/LabEntry";
import { ContactMessage } from "@/models/ContactMessage";
import { Feedback } from "@/models/Feedback";
import { SiteSettings } from "@/models/SiteSettings";
import { AnalyticsDaily } from "@/models/AnalyticsDaily";
import { toArticle, toFeedback, toLab, toMessage, toProject, toSettings, toSkill, toTimeline } from "./mappers";
import { CASE_STUDY_FIELDS, type ProjectDTO } from "../types";
import { isValidObjectId } from "mongoose";

/** Semua fungsi di sini memverifikasi session lebih dulu (defense in depth). */
async function ready() {
  await verifySession();
  if (!isDatabaseConfigured()) throw new Error("MONGODB_URI is not set");
  await connectDB();
}

export async function adminProjects() {
  await ready();
  return (await Project.find({}).sort({ order: 1, createdAt: -1 }).lean()).map(toProject);
}
export async function adminProject(id: string) {
  await ready();
  if (!isValidObjectId(id)) return null;
  const d = await Project.findById(id).lean();
  return d ? toProject(d) : null;
}

export async function adminArticles() {
  await ready();
  return (await Article.find({}).sort({ updatedAt: -1 }).lean()).map(toArticle);
}
export async function adminArticle(id: string) {
  await ready();
  if (!isValidObjectId(id)) return null;
  const d = await Article.findById(id).lean();
  return d ? toArticle(d) : null;
}

export async function adminSkills() {
  await ready();
  return (await Skill.find({}).sort({ order: 1, name: 1 }).lean()).map(toSkill);
}
export async function adminTimeline() {
  await ready();
  return (await TimelineEntry.find({}).sort({ type: 1, order: 1, start: -1 }).lean()).map(toTimeline);
}
export async function adminLab() {
  await ready();
  return (await LabEntry.find({}).sort({ code: 1 }).lean()).map(toLab);
}
export async function adminMessages(status?: string) {
  await ready();
  type S = "new" | "read" | "archived";
  const filter = ["new", "read", "archived"].includes(status ?? "")
    ? { status: status as S }
    : { status: { $ne: "archived" as S } };
  return (await ContactMessage.find(filter).sort({ createdAt: -1 }).limit(200).lean()).map(toMessage);
}
export async function adminFeedback() {
  await ready();
  return (await Feedback.find({}).sort({ _id: -1 }).limit(300).lean()).map(toFeedback);
}
export async function adminSettings() {
  await ready();
  return { settings: toSettings(await SiteSettings.findOne({ key: "site" }).lean()), exists: Boolean(await SiteSettings.exists({ key: "site" })) };
}

/** Field yang belum diisi per proyek — untuk meter kelengkapan & daftar "perlu dilengkapi". */
export function projectGaps(p: ProjectDTO) {
  const basics: [string, boolean][] = [
    ["Tahun", Boolean(p.year)],
    ["Status", p.status !== "unspecified"],
    ["Thumbnail", Boolean(p.thumbnail)],
    ["Repo/Demo", Boolean(p.links.repo || p.links.demo)],
  ];
  const csFilled = CASE_STUDY_FIELDS.filter((f) => p.caseStudy[f.key]).length;
  const gaps = basics.filter(([, ok]) => !ok).map(([k]) => k);
  if (csFilled < CASE_STUDY_FIELDS.length) gaps.push(`Case study ${csFilled}/${CASE_STUDY_FIELDS.length}`);
  const total = basics.length + CASE_STUDY_FIELDS.length;
  const filled = basics.filter(([, ok]) => ok).length + csFilled;
  return { gaps, completeness: Math.round((filled / total) * 100) };
}

export async function adminOverview() {
  await ready();
  const since = new Date(Date.now() - 29 * 86400000);
  const sinceDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(since);

  const [counts, analytics] = await Promise.all([
    Promise.all([
      Project.countDocuments({}),
      Article.countDocuments({ published: true }),
      Article.countDocuments({ published: false }),
      ContactMessage.countDocuments({ status: "new" }),
      Feedback.countDocuments({ hidden: { $ne: true } }),
      LabEntry.countDocuments({}),
      Skill.countDocuments({}),
    ]),
    AnalyticsDaily.find({ day: { $gte: sinceDay } }).lean(),
  ]);

  const days: { day: string; views: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date(Date.now() - i * 86400000));
    days.push({ day: d, views: 0 });
  }
  const top = (kind: string) => {
    const m = new Map<string, number>();
    analytics.filter((a) => a.kind === kind).forEach((a) => m.set(a.key, (m.get(a.key) ?? 0) + a.count));
    return [...m].sort((a, b) => b[1] - a[1]).slice(0, 8);
  };
  analytics
    .filter((a) => a.kind === "pageview")
    .forEach((a) => {
      const d = days.find((x) => x.day === a.day);
      if (d) d.views += a.count;
    });

  const [projects, articles, drafts, newMessages, feedback, lab, skills] = counts;
  return {
    counts: { projects, articles, drafts, newMessages, feedback, lab, skills },
    days,
    totalViews: days.reduce((s, d) => s + d.views, 0),
    topPages: top("pageview"),
    topOutbound: top("outbound"),
    topTerminal: top("terminal"),
    topSearch: top("search"),
  };
}
