"use client";

import { saveProject } from "@/app/admin/_actions/content";
import { CASE_STUDY_FIELDS, PROJECT_STATUSES, type ProjectDTO } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { AField, Checkbox, StatusMessage, Submit, useAdminForm } from "./ui";
import { MarkdownField } from "./MarkdownField";
import { useState } from "react";

const CS_HINTS: Record<string, string> = {
  overview: "Gambaran singkat proyek.",
  problem: "Masalah apa yang diselesaikan, untuk siapa.",
  objectives: "Tujuan yang ingin dicapai.",
  role: "Peran dan tanggung jawab kamu.",
  approach: "Pendekatan teknis dan alasan pemilihannya.",
  architecture: "Komponen sistem dan alur data.",
  process: "Tahapan pengembangan.",
  challenges: "Tantangan utama.",
  solutions: "Cara mengatasinya.",
  results: "Hasil nyata — hanya data yang benar-benar ada.",
  lessons: "Apa yang dipelajari.",
};

export function ProjectForm({ project }: { project?: ProjectDTO }) {
  const { state, pending, onSubmit, err } = useAdminForm(saveProject.bind(null, project?.id ?? null));
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-10">
      <section className="grid gap-5 md:grid-cols-2">
        <AField name="title" label="Judul" error={err("title")}>
          <input
            id="title"
            name="title"
            required
            defaultValue={project?.title}
            onChange={(e) => !slugTouched && setSlug(slugify(e.target.value))}
            className="afield"
          />
        </AField>
        <AField name="slug" label="Slug (URL)" error={err("slug")} hint={`/projects/${slug || "…"}`}>
          <input
            id="slug"
            name="slug"
            required
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            className="afield mono"
          />
        </AField>
        <AField name="category" label="Kategori" error={err("category")} hint="mis. Search System, Web Application, Networking">
          <input id="category" name="category" defaultValue={project?.category} className="afield" />
        </AField>
        <div className="grid grid-cols-3 gap-4">
          <AField name="year" label="Tahun" error={err("year")}>
            <input id="year" name="year" defaultValue={project?.year} placeholder="2025" className="afield mono" />
          </AField>
          <AField name="status" label="Status" error={err("status")}>
            <select id="status" name="status" defaultValue={project?.status ?? "unspecified"} className="afield">
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === "unspecified" ? "— belum diisi" : s}
                </option>
              ))}
            </select>
          </AField>
          <AField name="order" label="Urutan" error={err("order")}>
            <input id="order" name="order" type="number" min={0} defaultValue={project?.order ?? 100} className="afield mono" />
          </AField>
        </div>
        <AField name="summary" label="Ringkasan" error={err("summary")} className="md:col-span-2">
          <textarea id="summary" name="summary" rows={3} defaultValue={project?.summary} className="afield !font-sans !text-sm" />
        </AField>
        <AField name="tech" label="Teknologi" error={err("tech")} hint="Pisahkan dengan koma">
          <input id="tech" name="tech" defaultValue={project?.tech.join(", ")} className="afield" />
        </AField>
        <AField name="thumbnail" label="Thumbnail URL" error={err("thumbnail")} hint="/projects/nama.png atau https://…">
          <input id="thumbnail" name="thumbnail" defaultValue={project?.thumbnail} className="afield mono" />
        </AField>
        <AField name="demo" label="Live demo" error={err("demo")}>
          <input id="demo" name="demo" defaultValue={project?.links.demo} placeholder="https://" className="afield mono" />
        </AField>
        <AField name="repo" label="Repository" error={err("repo")}>
          <input id="repo" name="repo" defaultValue={project?.links.repo} placeholder="https://github.com/…" className="afield mono" />
        </AField>
        <AField name="gallery" label="Screenshots" error={err("gallery")} hint="Satu per baris: URL | caption" className="md:col-span-2">
          <textarea
            id="gallery"
            name="gallery"
            rows={3}
            defaultValue={project?.gallery.map((g) => (g.caption ? `${g.src} | ${g.caption}` : g.src)).join("\n")}
            className="afield"
          />
        </AField>
        <div className="flex gap-6 md:col-span-2">
          <Checkbox name="published" label="Published" defaultChecked={project?.published ?? true} />
          <Checkbox name="featured" label="Featured di Home" defaultChecked={project?.featured} />
        </div>
      </section>

      <section>
        <h2 className="h3 mb-1">Case study</h2>
        <p className="mb-6 text-sm text-fg-2">Bagian yang dikosongkan tidak ditampilkan di halaman publik. Jangan isi dengan data yang tidak benar.</p>
        <div className="grid gap-6">
          {CASE_STUDY_FIELDS.map((f, i) => (
            <AField key={f.key} name={`cs_${f.key}`} label={`${String(i + 1).padStart(2, "0")} — ${f.label}`} hint={CS_HINTS[f.key]}>
              <MarkdownField name={`cs_${f.key}`} defaultValue={project?.caseStudy[f.key]} rows={5} />
            </AField>
          ))}
        </div>
      </section>

      <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-4 border-t border-line bg-ink-950/95 px-5 py-4 backdrop-blur md:-mx-10 md:px-10">
        <Submit pending={pending}>{project ? "Simpan perubahan" : "Buat proyek"}</Submit>
        <StatusMessage state={state} />
      </div>
    </form>
  );
}
