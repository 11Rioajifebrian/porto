import type { Metadata } from "next";
import { Suspense } from "react";
import { getProjects } from "@/lib/data/public";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProjectsExplorer } from "@/components/projects/ProjectsExplorer";
import { ProjectIndex } from "@/components/projects/ProjectIndex";
import { EmptyState } from "@/components/ui/EmptyState";
import { pad } from "@/lib/utils";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Selected Works",
  description: "Proyek pilihan Rio Aji Febrian: sistem pencarian, aplikasi web & mobile, database, dan jaringan — lengkap dengan case study.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  const categories = new Set(projects.map((p) => p.category).filter(Boolean)).size;

  return (
    <>
      <PageHeader
        code="02 — WORKS"
        title={
          <>
            Selected
            <br />
            works<span className="text-acid">.</span>
          </>
        }
        intro="Sistem pencarian, aplikasi, database, dan jaringan. Setiap proyek punya case study — masalahnya, pendekatannya, dan apa yang dipelajari."
        meta={
          <dl className="mono grid grid-cols-2 gap-4 border-t border-line pt-4 text-xs">
            <div>
              <dt className="text-fg-3">Works</dt>
              <dd className="mt-1 text-2xl text-fg">{pad(projects.length)}</dd>
            </div>
            <div>
              <dt className="text-fg-3">Categories</dt>
              <dd className="mt-1 text-2xl text-fg">{pad(categories)}</dd>
            </div>
          </dl>
        }
      />
      <section className="shell pt-12 md:pt-16" aria-label="Daftar proyek">
        {projects.length === 0 ? (
          <EmptyState code="EMPTY INDEX" title="Belum ada proyek yang dipublikasikan." />
        ) : (
          <Suspense fallback={<ProjectIndex projects={projects} />}>
            <ProjectsExplorer projects={projects} />
          </Suspense>
        )}
      </section>
    </>
  );
}
