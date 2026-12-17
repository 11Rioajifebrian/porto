"use client";

import { saveSettings } from "@/app/admin/_actions/settings";
import { AVAILABILITY_STATUSES, type SettingsDTO } from "@/lib/types";
import { AField, StatusMessage, Submit, useAdminForm } from "./ui";

export function SettingsForm({ settings }: { settings: SettingsDTO }) {
  const { state, pending, onSubmit, err } = useAdminForm(saveSettings);
  const { availability: a, profile: p, resume: r } = settings;
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-12">
      <fieldset className="grid gap-5 md:grid-cols-3">
        <legend className="h3 mb-4">Availability</legend>
        <AField name="availabilityStatus" label="Status" error={err("availabilityStatus")}>
          <select id="availabilityStatus" name="availabilityStatus" defaultValue={a.status} className="afield">
            {AVAILABILITY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === "open" ? "Open — tersedia" : s === "limited" ? "Limited — terbatas" : "Closed — tidak tersedia"}
              </option>
            ))}
          </select>
        </AField>
        <AField name="availabilityLabel" label="Label (tampil di hero & kontak)" error={err("availabilityLabel")} className="md:col-span-2">
          <input id="availabilityLabel" name="availabilityLabel" defaultValue={a.label} className="afield" />
        </AField>
        <AField name="availabilityNote" label="Catatan (opsional)" error={err("availabilityNote")} className="md:col-span-3" hint="mis. Terbuka untuk posisi full-time & freelance mulai Januari.">
          <input id="availabilityNote" name="availabilityNote" defaultValue={a.note} className="afield" />
        </AField>
      </fieldset>

      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="h3 mb-4">Profil</legend>
        <AField name="name" label="Nama" error={err("name")}>
          <input id="name" name="name" defaultValue={p.name} className="afield" />
        </AField>
        <AField name="role" label="Peran" error={err("role")} hint="Gunakan / untuk dua baris di hero">
          <input id="role" name="role" defaultValue={p.role} className="afield" />
        </AField>
        <AField name="headline" label="Headline" error={err("headline")} className="md:col-span-2">
          <input id="headline" name="headline" defaultValue={p.headline} className="afield" />
        </AField>
        <AField name="intro" label="Intro" error={err("intro")} className="md:col-span-2">
          <textarea id="intro" name="intro" rows={3} defaultValue={p.intro} className="afield !font-sans !text-sm" />
        </AField>
        <AField name="location" label="Lokasi" error={err("location")}>
          <input id="location" name="location" defaultValue={p.location} className="afield" />
        </AField>
        <AField name="email" label="Email publik" error={err("email")}>
          <input id="email" name="email" type="email" defaultValue={p.email} className="afield" />
        </AField>
      </fieldset>

      <fieldset className="grid gap-5 md:grid-cols-2">
        <legend className="h3 mb-4">Sosial</legend>
        <AField name="github" label="GitHub URL" error={err("github")}>
          <input id="github" name="github" defaultValue={p.socials.github} className="afield mono" />
        </AField>
        <AField name="linkedin" label="LinkedIn URL" error={err("linkedin")} hint={!p.socials.linkedin ? "Belum diisi — URL lama (linkedin.com/in/rio) tampak placeholder." : undefined}>
          <input id="linkedin" name="linkedin" defaultValue={p.socials.linkedin} placeholder="https://www.linkedin.com/in/…" className="afield mono" />
        </AField>
        <AField name="instagram" label="Instagram URL (opsional)" error={err("instagram")}>
          <input id="instagram" name="instagram" defaultValue={p.socials.instagram} className="afield mono" />
        </AField>
        <AField name="whatsapp" label="WhatsApp (62…)" error={err("whatsapp")} hint="Kosongkan untuk menyembunyikan">
          <input id="whatsapp" name="whatsapp" inputMode="numeric" defaultValue={p.socials.whatsapp} className="afield mono" />
        </AField>
      </fieldset>

      <fieldset className="grid gap-5">
        <legend className="h3 mb-4">Resume</legend>
        <AField name="resumeSummary" label="Professional summary" error={err("resumeSummary")}>
          <textarea id="resumeSummary" name="resumeSummary" rows={4} defaultValue={r.summary} className="afield !font-sans !text-sm" />
        </AField>
        <AField
          name="resumePdfUrl"
          label="URL PDF resume (opsional)"
          error={err("resumePdfUrl")}
          hint="Mis. /resume.pdf (taruh di folder public) atau link Google Drive. Bila kosong, tombol Download memakai cetak-ke-PDF halaman /resume."
        >
          <input id="resumePdfUrl" name="resumePdfUrl" defaultValue={r.pdfUrl} className="afield mono" />
        </AField>
      </fieldset>

      <div className="sticky bottom-0 -mx-5 flex flex-wrap items-center gap-4 border-t border-line bg-ink-950/95 px-5 py-4 backdrop-blur md:-mx-10 md:px-10">
        <Submit pending={pending}>Simpan pengaturan</Submit>
        <StatusMessage state={state} />
      </div>
    </form>
  );
}
