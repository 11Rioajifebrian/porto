"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { isValidObjectId } from "mongoose";
import { guard, dbError } from "./shared";
import { Project } from "@/models/Project";
import { Article } from "@/models/Article";
import { Skill } from "@/models/Skill";
import { TimelineEntry } from "@/models/TimelineEntry";
import { LabEntry } from "@/models/LabEntry";
import { TAGS } from "@/lib/data/public";
import { verifySession } from "@/lib/dal";
import { renderMarkdown } from "@/lib/markdown";
import { CASE_STUDY_FIELDS, type ActionState } from "@/lib/types";
import { articleSchema, bool, fail, labSchema, projectSchema, skillSchema, str, timelineSchema } from "@/lib/validation";
import { toList } from "@/lib/utils";

const ok = (message: string): ActionState => ({ ok: true, message });

/* ------------------------------------------------------------------ Projects */
export async function saveProject(id: string | null, _prev: ActionState, form: FormData): Promise<ActionState> {
  await guard();
  const gallery = str(form.get("gallery"))
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [src, ...cap] = l.split("|");
      return { src: src.trim(), caption: cap.join("|").trim() };
    });
  const parsed = projectSchema.safeParse({
    slug: str(form.get("slug")),
    title: str(form.get("title")),
    category: str(form.get("category")),
    year: str(form.get("year")),
    summary: str(form.get("summary")),
    tech: toList(form.get("tech")),
    thumbnail: str(form.get("thumbnail")),
    status: str(form.get("status")),
    featured: bool(form.get("featured")),
    published: bool(form.get("published")),
    order: str(form.get("order")) || "100",
    repo: str(form.get("repo")),
    demo: str(form.get("demo")),
    gallery,
    caseStudy: Object.fromEntries(CASE_STUDY_FIELDS.map((f) => [f.key, str(form.get(`cs_${f.key}`))])),
  });
  if (!parsed.success) return fail(parsed.error);
  const { repo, demo, ...rest } = parsed.data;
  const doc = { ...rest, links: { repo, demo } };

  let newId = id;
  try {
    if (id) {
      if (!isValidObjectId(id)) return { ok: false, message: "ID tidak valid." };
      await Project.findByIdAndUpdate(id, doc, { runValidators: true });
    } else {
      newId = String((await Project.create(doc))._id);
    }
  } catch (err) {
    return dbError(err);
  }
  updateTag(TAGS.projects);
  if (!id) redirect(`/admin/projects/${newId}?created=1`);
  return ok("Proyek tersimpan. Halaman publik sudah diperbarui.");
}

export async function deleteProject(id: string) {
  await guard();
  if (isValidObjectId(id)) await Project.findByIdAndDelete(id);
  updateTag(TAGS.projects);
  redirect("/admin/projects");
}

/* ------------------------------------------------------------------ Articles */
export async function saveArticle(id: string | null, _prev: ActionState, form: FormData): Promise<ActionState> {
  await guard();
  const parsed = articleSchema.safeParse({
    slug: str(form.get("slug")),
    title: str(form.get("title")),
    excerpt: str(form.get("excerpt")),
    content: str(form.get("content")),
    category: str(form.get("category")),
    tags: toList(form.get("tags")),
    coverImage: str(form.get("coverImage")),
    published: bool(form.get("published")),
  });
  if (!parsed.success) return fail(parsed.error);

  let newId = id;
  try {
    const existing = id && isValidObjectId(id) ? await Article.findById(id).lean() : null;
    if (id && !existing) return { ok: false, message: "Artikel tidak ditemukan." };
    // publishedAt diset saat pertama kali terbit, dipertahankan setelahnya.
    const publishedAt = parsed.data.published ? (existing?.publishedAt ?? new Date()) : (existing?.publishedAt ?? null);
    const doc = { ...parsed.data, publishedAt };
    if (id) await Article.findByIdAndUpdate(id, doc, { runValidators: true });
    else newId = String((await Article.create(doc))._id);
  } catch (err) {
    return dbError(err);
  }
  updateTag(TAGS.articles);
  if (!id) redirect(`/admin/articles/${newId}?created=1`);
  return ok(parsed.data.published ? "Artikel tersimpan & terbit." : "Draft tersimpan (belum terbit).");
}

export async function deleteArticle(id: string) {
  await guard();
  if (isValidObjectId(id)) await Article.findByIdAndDelete(id);
  updateTag(TAGS.articles);
  redirect("/admin/articles");
}

/* -------------------------------------------------------------------- Skills */
export async function saveSkill(id: string | null, _prev: ActionState, form: FormData): Promise<ActionState> {
  await guard();
  const parsed = skillSchema.safeParse({
    name: str(form.get("name")),
    category: str(form.get("category")),
    level: str(form.get("level")),
    order: str(form.get("order")) || "100",
    featured: bool(form.get("featured")),
  });
  if (!parsed.success) return fail(parsed.error);
  try {
    if (id) await Skill.findByIdAndUpdate(id, parsed.data, { runValidators: true });
    else await Skill.create(parsed.data);
  } catch (err) {
    return dbError(err);
  }
  updateTag(TAGS.skills);
  return ok(id ? "Skill diperbarui." : "Skill ditambahkan.");
}

export async function deleteSkill(id: string) {
  await guard();
  if (isValidObjectId(id)) await Skill.findByIdAndDelete(id);
  updateTag(TAGS.skills);
}

/* ------------------------------------------------------------------ Timeline */
export async function saveTimeline(id: string | null, _prev: ActionState, form: FormData): Promise<ActionState> {
  await guard();
  const parsed = timelineSchema.safeParse({
    type: str(form.get("type")),
    title: str(form.get("title")),
    org: str(form.get("org")),
    location: str(form.get("location")),
    start: str(form.get("start")),
    end: str(form.get("end")),
    description: str(form.get("description")),
    link: str(form.get("link")),
    order: str(form.get("order")) || "100",
  });
  if (!parsed.success) return fail(parsed.error);
  try {
    if (id) await TimelineEntry.findByIdAndUpdate(id, parsed.data, { runValidators: true });
    else await TimelineEntry.create(parsed.data);
  } catch (err) {
    return dbError(err);
  }
  updateTag(TAGS.timeline);
  return ok(id ? "Entri diperbarui." : "Entri ditambahkan.");
}

export async function deleteTimeline(id: string) {
  await guard();
  if (isValidObjectId(id)) await TimelineEntry.findByIdAndDelete(id);
  updateTag(TAGS.timeline);
}

/* ----------------------------------------------------------------------- Lab */
export async function saveLab(id: string | null, _prev: ActionState, form: FormData): Promise<ActionState> {
  await guard();
  const parsed = labSchema.safeParse({
    code: str(form.get("code")),
    slug: str(form.get("slug")),
    title: str(form.get("title")),
    category: str(form.get("category")),
    summary: str(form.get("summary")),
    tech: toList(form.get("tech")),
    status: str(form.get("status")),
    link: str(form.get("link")),
    repo: str(form.get("repo")),
    date: str(form.get("date")),
    published: bool(form.get("published")),
  });
  if (!parsed.success) return fail(parsed.error);
  try {
    if (id) await LabEntry.findByIdAndUpdate(id, parsed.data, { runValidators: true });
    else await LabEntry.create(parsed.data);
  } catch (err) {
    return dbError(err);
  }
  updateTag(TAGS.lab);
  return ok(id ? "Eksperimen diperbarui." : "Eksperimen ditambahkan.");
}

export async function deleteLab(id: string) {
  await guard();
  if (isValidObjectId(id)) await LabEntry.findByIdAndDelete(id);
  updateTag(TAGS.lab);
}

/* ------------------------------------------------------------------ Preview */
export async function previewMarkdown(markdown: string) {
  await verifySession();
  if (typeof markdown !== "string" || markdown.length > 100_000) return "";
  return (await renderMarkdown(markdown)).html;
}
