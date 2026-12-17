import { adminSkills } from "@/lib/data/admin";
import { PageTitle, DbUnavailable } from "@/components/admin/PageTitle";
import { SkillForm } from "@/components/admin/SkillForm";
import { ConfirmSubmit } from "@/components/admin/ui";
import { deleteSkill } from "../../_actions/content";

export const dynamic = "force-dynamic";

export default async function AdminSkills() {
  let skills;
  try {
    skills = await adminSkills();
  } catch (e) {
    return <DbUnavailable error={e} />;
  }
  return (
    <>
      <PageTitle title="Skills" description="Level 0–100 adalah penilaian diri, ditampilkan publik sebagai tingkatan (Core ≥ 80, Proficient ≥ 65, Working)." />
      <section className="mb-10 border border-line p-4">
        <p className="label mb-3">Tambah skill</p>
        <SkillForm />
      </section>
      <ul className="flex flex-col gap-2">
        {skills.map((s) => (
          <li key={s.id} className="border-b border-line pb-3">
            <SkillForm key={`${s.id}-${s.level}-${s.order}-${s.name}-${s.category}`} skill={s} />
            <form action={deleteSkill.bind(null, s.id)} className="mt-1">
              <ConfirmSubmit message={`Hapus skill "${s.name}"?`}>Delete {s.name}</ConfirmSubmit>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
