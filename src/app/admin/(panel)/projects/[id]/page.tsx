import Link from "next/link";
import { notFound } from "next/navigation";
import { adminProject, projectGaps } from "@/lib/data/admin";
import { PageTitle } from "@/components/admin/PageTitle";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { ConfirmSubmit } from "@/components/admin/ui";
import { deleteProject } from "../../../_actions/content";

export const dynamic = "force-dynamic";

export default async function EditProject({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const project = await adminProject(id);
  if (!project) notFound();
  const { gaps, completeness } = projectGaps(project);

  return (
    <>
      <PageTitle
        title={project.title}
        description={
          <>
            {created && <span className="mr-2 text-acid">Proyek dibuat.</span>}
            Kelengkapan {completeness}%{gaps.length > 0 && ` — belum: ${gaps.join(", ")}`}
          </>
        }
        actions={
          <div className="flex items-center gap-6">
            <Link href={`/projects/${project.slug}`} target="_blank" className="label hover:text-fg">
              View ↗
            </Link>
            <form action={deleteProject.bind(null, project.id)}>
              <ConfirmSubmit message={`Hapus "${project.title}"? Tindakan ini tidak bisa dibatalkan.`}>Delete</ConfirmSubmit>
            </form>
          </div>
        }
      />
      <ProjectForm key={project.updatedAt} project={project} />
    </>
  );
}
