import { adminTimeline } from "@/lib/data/admin";
import { PageTitle, DbUnavailable } from "@/components/admin/PageTitle";
import { TimelineForm } from "@/components/admin/TimelineForm";
import { ConfirmSubmit } from "@/components/admin/ui";
import { deleteTimeline } from "../../_actions/content";

export const dynamic = "force-dynamic";

export default async function AdminTimeline() {
  let entries;
  try {
    entries = await adminTimeline();
  } catch (e) {
    return <DbUnavailable error={e} />;
  }
  return (
    <>
      <PageTitle
        title="Experience & Education"
        description="Satu sumber untuk timeline About, Journey di Home, dan Resume. Tipe certification tampil di bagian sertifikasi."
      />
      <details className="mb-10 border border-line p-4" open={entries.length === 0}>
        <summary className="label cursor-pointer">+ Tambah entri</summary>
        <div className="mt-4">
          <TimelineForm />
        </div>
      </details>
      <ul className="flex flex-col gap-3">
        {entries.map((e) => (
          <li key={e.id}>
            <details className="border border-line">
              <summary className="flex cursor-pointer flex-wrap items-baseline gap-x-4 gap-y-1 p-4">
                <span className="mono text-xs text-acid">{e.type}</span>
                <span className="font-medium">{e.title}</span>
                <span className="text-sm text-fg-2">{e.org}</span>
                <span className="mono ml-auto text-xs text-fg-3">{[e.start, e.end].filter(Boolean).join(" – ")}</span>
              </summary>
              <div className="border-t border-line p-4">
                <TimelineForm key={JSON.stringify(e)} entry={e} />
                <form action={deleteTimeline.bind(null, e.id)} className="mt-4">
                  <ConfirmSubmit message={`Hapus "${e.title}"?`}>Delete entry</ConfirmSubmit>
                </form>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
