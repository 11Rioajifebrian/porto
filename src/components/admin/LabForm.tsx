"use client";

import { saveLab } from "@/app/admin/_actions/content";
import { LAB_CATEGORIES, LAB_STATUSES, type LabDTO } from "@/lib/types";
import { AField, Checkbox, StatusMessage, Submit, useAdminForm } from "./ui";

export function LabForm({ entry, nextCode }: { entry?: LabDTO; nextCode?: string }) {
  const { state, pending, onSubmit, err, formRef } = useAdminForm(saveLab.bind(null, entry?.id ?? null), { resetOnSuccess: !entry });
  const p = entry?.id ?? "new";
  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="grid gap-4 md:grid-cols-4"
    >
      <AField name={`${p}-code`} label="Kode" error={err("code")}>
        <input id={`${p}-code`} name="code" defaultValue={entry?.code ?? nextCode} className="afield mono" />
      </AField>
      <AField name={`${p}-title`} label="Judul" error={err("title")} className="md:col-span-2">
        <input id={`${p}-title`} name="title" defaultValue={entry?.title} className="afield" />
      </AField>
      <AField name={`${p}-slug`} label="Slug" error={err("slug")}>
        <input id={`${p}-slug`} name="slug" defaultValue={entry?.slug} className="afield mono" />
      </AField>
      <AField name={`${p}-category`} label="Kategori" error={err("category")}>
        <select id={`${p}-category`} name="category" defaultValue={entry?.category ?? LAB_CATEGORIES[0]} className="afield">
          {LAB_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </AField>
      <AField name={`${p}-status`} label="Status" error={err("status")}>
        <select id={`${p}-status`} name="status" defaultValue={entry?.status ?? "prototype"} className="afield">
          {LAB_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </AField>
      <AField name={`${p}-date`} label="Tanggal" error={err("date")} hint="YYYY-MM">
        <input id={`${p}-date`} name="date" defaultValue={entry?.date} className="afield mono" />
      </AField>
      <AField name={`${p}-tech`} label="Teknologi" error={err("tech")} hint="Koma">
        <input id={`${p}-tech`} name="tech" defaultValue={entry?.tech.join(", ")} className="afield" />
      </AField>
      <AField name={`${p}-summary`} label="Ringkasan" error={err("summary")} className="md:col-span-4">
        <textarea id={`${p}-summary`} name="summary" rows={2} defaultValue={entry?.summary} className="afield !font-sans !text-sm" />
      </AField>
      <AField name={`${p}-link`} label="Link (internal /… atau https://)" error={err("link")} className="md:col-span-2">
        <input id={`${p}-link`} name="link" defaultValue={entry?.link} className="afield mono" />
      </AField>
      <AField name={`${p}-repo`} label="Repository" error={err("repo")} className="md:col-span-2">
        <input id={`${p}-repo`} name="repo" defaultValue={entry?.repo} className="afield mono" />
      </AField>
      <div className="flex flex-wrap items-center gap-4 md:col-span-4">
        <Checkbox name="published" label="Published" defaultChecked={entry?.published ?? true} />
        <Submit pending={pending}>{entry ? "Save" : "Add experiment"}</Submit>
        <StatusMessage state={state} />
      </div>
    </form>
  );
}
