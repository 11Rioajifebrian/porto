"use client";

import { saveTimeline } from "@/app/admin/_actions/content";
import { TIMELINE_TYPES, type TimelineDTO } from "@/lib/types";
import { AField, StatusMessage, Submit, useAdminForm } from "./ui";

export function TimelineForm({ entry }: { entry?: TimelineDTO }) {
  const { state, pending, onSubmit, err, formRef } = useAdminForm(saveTimeline.bind(null, entry?.id ?? null), { resetOnSuccess: !entry });
  const p = entry?.id ?? "new";
  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="grid gap-4 md:grid-cols-4"
    >
      <AField name={`${p}-type`} label="Tipe" error={err("type")}>
        <select id={`${p}-type`} name="type" defaultValue={entry?.type ?? "experience"} className="afield">
          {TIMELINE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </AField>
      <AField name={`${p}-title`} label="Judul / posisi" error={err("title")} className="md:col-span-3">
        <input id={`${p}-title`} name="title" defaultValue={entry?.title} className="afield" />
      </AField>
      <AField name={`${p}-org`} label="Organisasi / institusi" error={err("org")} className="md:col-span-2">
        <input id={`${p}-org`} name="org" defaultValue={entry?.org} className="afield" />
      </AField>
      <AField name={`${p}-location`} label="Lokasi" error={err("location")}>
        <input id={`${p}-location`} name="location" defaultValue={entry?.location} className="afield" />
      </AField>
      <div className="grid grid-cols-3 gap-3">
        <AField name={`${p}-start`} label="Mulai" error={err("start")}>
          <input id={`${p}-start`} name="start" defaultValue={entry?.start} placeholder="2024" className="afield mono" />
        </AField>
        <AField name={`${p}-end`} label="Selesai" error={err("end")}>
          <input id={`${p}-end`} name="end" defaultValue={entry?.end} placeholder="Now" className="afield mono" />
        </AField>
        <AField name={`${p}-order`} label="Urut" error={err("order")}>
          <input id={`${p}-order`} name="order" type="number" defaultValue={entry?.order ?? 100} className="afield mono" />
        </AField>
      </div>
      <AField name={`${p}-description`} label="Deskripsi" error={err("description")} className="md:col-span-3">
        <textarea id={`${p}-description`} name="description" rows={3} defaultValue={entry?.description} className="afield !font-sans !text-sm" />
      </AField>
      <AField name={`${p}-link`} label="Link (credential, dsb.)" error={err("link")}>
        <input id={`${p}-link`} name="link" defaultValue={entry?.link} className="afield mono" />
      </AField>
      <div className="flex items-center gap-3 md:col-span-4">
        <Submit pending={pending}>{entry ? "Save" : "Add entry"}</Submit>
        <StatusMessage state={state} />
      </div>
    </form>
  );
}
