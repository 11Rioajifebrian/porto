import Link from "next/link";
import { adminProjects, projectGaps } from "@/lib/data/admin";
import { PageTitle, DbUnavailable } from "@/components/admin/PageTitle";
import { PROJECT_STATUS_LABEL } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminProjects() {
  let projects;
  try {
    projects = await adminProjects();
  } catch (e) {
    return <DbUnavailable error={e} />;
  }
  return (
    <>
      <PageTitle
        title="Projects"
        description="Urutan menentukan posisi di index. Proyek featured pertama tampil di Home."
        actions={
          <Link href="/admin/projects/new" className="inline-flex min-h-10 items-center bg-acid px-4 text-sm font-medium text-acid-ink hover:bg-fg">
            + New project
          </Link>
        }
      />
      {projects.length === 0 ? (
        <p className="text-sm text-fg-3">Belum ada proyek. Buat baru atau impor konten awal dari Overview.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="label border-b border-line text-left">
                <th className="py-2 pr-4 font-normal">#</th>
                <th className="py-2 pr-4 font-normal">Title</th>
                <th className="py-2 pr-4 font-normal">Category</th>
                <th className="py-2 pr-4 font-normal">Status</th>
                <th className="py-2 pr-4 font-normal">Visibility</th>
                <th className="py-2 font-normal">Complete</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => {
                const { completeness } = projectGaps(p);
                return (
                  <tr key={p.id} className="border-b border-line">
                    <td className="mono py-3 pr-4 text-fg-3">{p.order}</td>
                    <td className="py-3 pr-4">
                      <Link href={`/admin/projects/${p.id}`} className="font-medium hover:text-acid">
                        {p.title}
                      </Link>
                      {p.featured && <span className="mono ml-2 text-[0.625rem] text-acid">FEATURED</span>}
                    </td>
                    <td className="py-3 pr-4 text-fg-2">{p.category || "—"}</td>
                    <td className="py-3 pr-4 text-fg-2">{PROJECT_STATUS_LABEL[p.status] || <span className="text-warn">belum diisi</span>}</td>
                    <td className="py-3 pr-4">{p.published ? "Published" : <span className="text-fg-3">Hidden</span>}</td>
                    <td className="mono py-3 text-fg-2">{completeness}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
