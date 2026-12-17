"use server";

import { updateTag } from "next/cache";
import { guard, dbError } from "./shared";
import { SiteSettings } from "@/models/SiteSettings";
import { Project } from "@/models/Project";
import { Skill } from "@/models/Skill";
import { TimelineEntry } from "@/models/TimelineEntry";
import { LabEntry } from "@/models/LabEntry";
import { TAGS } from "@/lib/data/public";
import { DEFAULT_SETTINGS, SEED_LAB, SEED_PROJECTS, SEED_SKILLS, SEED_TIMELINE } from "@/lib/content/seed";
import { fail, settingsSchema, str } from "@/lib/validation";
import type { ActionState } from "@/lib/types";

export async function saveSettings(_prev: ActionState, form: FormData): Promise<ActionState> {
  await guard();
  const keys = [
    "availabilityStatus", "availabilityLabel", "availabilityNote", "name", "role", "headline", "intro", "location",
    "email", "github", "linkedin", "instagram", "whatsapp", "resumeSummary", "resumePdfUrl",
  ] as const;
  const parsed = settingsSchema.safeParse(Object.fromEntries(keys.map((k) => [k, str(form.get(k))])));
  if (!parsed.success) return fail(parsed.error);
  const d = parsed.data;

  try {
    const current = await SiteSettings.findOne({ key: "site" }).lean();
    const availabilityChanged =
      !current ||
      current.availability?.status !== d.availabilityStatus ||
      current.availability?.label !== d.availabilityLabel ||
      current.availability?.note !== d.availabilityNote;
    await SiteSettings.findOneAndUpdate(
      { key: "site" },
      {
        key: "site",
        availability: {
          status: d.availabilityStatus,
          label: d.availabilityLabel,
          note: d.availabilityNote,
          updatedAt: availabilityChanged ? new Date() : (current?.availability?.updatedAt ?? new Date()),
        },
        profile: {
          name: d.name, role: d.role, headline: d.headline, intro: d.intro, location: d.location, email: d.email,
          socials: { github: d.github, linkedin: d.linkedin, instagram: d.instagram, whatsapp: d.whatsapp },
        },
        resume: { summary: d.resumeSummary, pdfUrl: d.resumePdfUrl },
      },
      { upsert: true, runValidators: true },
    );
  } catch (err) {
    return dbError(err);
  }
  updateTag(TAGS.settings);
  return { ok: true, message: "Pengaturan tersimpan. Hero, kontak, dan resume sudah diperbarui." };
}

/**
 * Impor konten awal. Idempoten: hanya menyisipkan entri yang belum ada ($setOnInsert),
 * tidak pernah menimpa data yang sudah diedit di admin.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- signature useActionState (progressive enhancement)
export async function importSeed(_prev?: ActionState, _form?: FormData): Promise<ActionState> {
  await guard();
  try {
    // Data seed berupa plain object; cast ke tipe operasi bulkWrite model masing-masing.
    type Ops<M extends { bulkWrite: (...a: never[]) => unknown }> = Parameters<M["bulkWrite"]>[0];
    const results = await Promise.all([
      Project.bulkWrite(SEED_PROJECTS.map((p) => ({ updateOne: { filter: { slug: p.slug }, update: { $setOnInsert: p }, upsert: true } })) as unknown as Ops<typeof Project>),
      Skill.bulkWrite(SEED_SKILLS.map((s) => ({ updateOne: { filter: { name: s.name }, update: { $setOnInsert: s }, upsert: true } })) as unknown as Ops<typeof Skill>),
      TimelineEntry.bulkWrite(SEED_TIMELINE.map((t) => ({ updateOne: { filter: { seedKey: t.seedKey }, update: { $setOnInsert: t }, upsert: true } })) as unknown as Ops<typeof TimelineEntry>),
      LabEntry.bulkWrite(SEED_LAB.map((l) => ({ updateOne: { filter: { slug: l.slug }, update: { $setOnInsert: l }, upsert: true } })) as unknown as Ops<typeof LabEntry>),
      SiteSettings.updateOne({ key: "site" }, { $setOnInsert: { key: "site", ...DEFAULT_SETTINGS, availability: { ...DEFAULT_SETTINGS.availability, updatedAt: new Date() } } }, { upsert: true }),
    ]);
    const inserted = results.reduce((s, r) => s + ((r as { upsertedCount?: number }).upsertedCount ?? 0), 0);
    Object.values(TAGS).forEach((t) => updateTag(t));
    return { ok: true, message: inserted ? `${inserted} entri awal diimpor.` : "Semua konten awal sudah ada — tidak ada yang diubah." };
  } catch (err) {
    return dbError(err);
  }
}
