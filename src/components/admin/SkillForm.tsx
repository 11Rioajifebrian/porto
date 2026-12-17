"use client";

import { saveSkill } from "@/app/admin/_actions/content";
import { SKILL_CATEGORIES, type SkillDTO } from "@/lib/types";
import { AField, Checkbox, StatusMessage, Submit, useAdminForm } from "./ui";

export function SkillForm({ skill }: { skill?: SkillDTO }) {
  const { state, pending, onSubmit, err, formRef } = useAdminForm(saveSkill.bind(null, skill?.id ?? null), { resetOnSuccess: !skill });
  const p = skill?.id ?? "new";
  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.2fr_90px_80px_auto_auto]"
    >
      <AField name={`${p}-name`} label="Nama" error={err("name")}>
        <input id={`${p}-name`} name="name" defaultValue={skill?.name} className="afield" />
      </AField>
      <AField name={`${p}-category`} label="Kategori" error={err("category")}>
        <input id={`${p}-category`} name="category" list="skill-cats" defaultValue={skill?.category ?? "Frontend"} className="afield" />
        {!skill && (
          <datalist id="skill-cats">
            {SKILL_CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        )}
      </AField>
      <AField name={`${p}-level`} label="Level" error={err("level")}>
        <input id={`${p}-level`} name="level" type="number" min={0} max={100} defaultValue={skill?.level ?? 60} className="afield mono" />
      </AField>
      <AField name={`${p}-order`} label="Urutan" error={err("order")}>
        <input id={`${p}-order`} name="order" type="number" min={0} defaultValue={skill?.order ?? 100} className="afield mono" />
      </AField>
      <Checkbox name="featured" label="Featured" defaultChecked={skill?.featured} />
      <div className="flex items-center gap-3">
        <Submit pending={pending}>{skill ? "Save" : "Add"}</Submit>
        <StatusMessage state={state} />
      </div>
    </form>
  );
}
