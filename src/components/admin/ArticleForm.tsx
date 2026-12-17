"use client";

import { useState } from "react";
import { saveArticle } from "@/app/admin/_actions/content";
import type { ArticleDTO } from "@/lib/types";
import { readingTime, slugify } from "@/lib/utils";
import { AField, Checkbox, StatusMessage, Submit, useAdminForm } from "./ui";
import { MarkdownField } from "./MarkdownField";

export function ArticleForm({ article, categories }: { article?: ArticleDTO; categories: string[] }) {
  const { state, pending, onSubmit, err } = useAdminForm(saveArticle.bind(null, article?.id ?? null));
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(article));

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
      <section className="grid gap-5 md:grid-cols-2">
        <AField name="title" label="Judul" error={err("title")} className="md:col-span-2">
          <input
            id="title"
            name="title"
            defaultValue={article?.title}
            onChange={(e) => !slugTouched && setSlug(slugify(e.target.value))}
            className="afield !text-base"
          />
        </AField>
        <AField name="slug" label="Slug" error={err("slug")} hint={`/journal/${slug || "…"}`}>
          <input id="slug" name="slug" value={slug} onChange={(e) => { setSlugTouched(true); setSlug(e.target.value); }} className="afield mono" />
        </AField>
        <AField name="category" label="Kategori" error={err("category")} hint="Pilih yang ada atau ketik baru">
          <input id="category" name="category" list="article-categories" defaultValue={article?.category} className="afield" />
          <datalist id="article-categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </AField>
        <AField name="excerpt" label="Ringkasan" error={err("excerpt")} className="md:col-span-2">
          <textarea id="excerpt" name="excerpt" rows={2} defaultValue={article?.excerpt} className="afield !font-sans !text-sm" />
        </AField>
        <AField name="tags" label="Tags" error={err("tags")} hint="Pisahkan dengan koma">
          <input id="tags" name="tags" defaultValue={article?.tags.join(", ")} className="afield" />
        </AField>
        <AField name="coverImage" label="Cover image URL" error={err("coverImage")}>
          <input id="coverImage" name="coverImage" defaultValue={article?.coverImage} className="afield mono" />
        </AField>
      </section>

      <AField
        name="content"
        label="Konten"
        error={err("content")}
        hint="Markdown: ## heading (masuk daftar isi), ```bahasa untuk code block, > kutipan, tabel GFM."
      >
        <MarkdownField name="content" defaultValue={article?.content} rows={24} />
      </AField>

      <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-5 border-t border-line bg-ink-950/95 px-5 py-4 backdrop-blur md:-mx-10 md:px-10">
        <Checkbox name="published" label="Terbitkan" defaultChecked={article?.published} />
        <Submit pending={pending}>{article ? "Simpan" : "Buat artikel"}</Submit>
        {article && <span className="mono text-xs text-fg-3">{readingTime(article.content)} min read</span>}
        <StatusMessage state={state} />
      </div>
    </form>
  );
}
