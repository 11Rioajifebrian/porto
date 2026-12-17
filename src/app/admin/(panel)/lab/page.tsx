import { adminLab } from "@/lib/data/admin";
import { PageTitle, DbUnavailable } from "@/components/admin/PageTitle";
import { LabForm } from "@/components/admin/LabForm";
import { ConfirmSubmit } from "@/components/admin/ui";
import { deleteLab } from "../../_actions/content";

export const dynamic = "force-dynamic";

export default async function AdminLab() {
  let entries;
  try {
    entries = await adminLab();
  } catch (e) {
    return <DbUnavailable error={e} />;
  }
  const max = Math.max(0, ...entries.map((e) => Number(e.code.replace(/\D/g, "")) || 0));
  const nextCode = `EXP-${String(max + 1).padStart(3, "0")}`;
  return (
    <>
      <PageTitle title="Developer Lab" description="Eksperimen, prototype, dan proyek kecil." />
      <details className="mb-10 border border-line p-4">
        <summary className="label cursor-pointer">+ Tambah eksperimen</summary>
        <div className="mt-4">
          <LabForm nextCode={nextCode} />
        </div>
      </details>
      <ul className="flex flex-col gap-3">
        {entries.map((e) => (
          <li key={e.id}>
            <details className="border border-line">
              <summary className="flex cursor-pointer flex-wrap items-baseline gap-x-4 p-4">
                <span className="mono text-xs text-acid">{e.code}</span>
                <span className="font-medium">{e.title}</span>
                <span className="text-sm text-fg-2">{e.category}</span>
                <span className="mono ml-auto text-xs text-fg-3">{e.published ? e.status : "hidden"}</span>
              </summary>
              <div className="border-t border-line p-4">
                <LabForm key={JSON.stringify(e)} entry={e} />
                <form action={deleteLab.bind(null, e.id)} className="mt-4">
                  <ConfirmSubmit message={`Hapus "${e.title}"?`}>Delete experiment</ConfirmSubmit>
                </form>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
