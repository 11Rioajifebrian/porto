import Link from "next/link";
import type { ProjectDTO } from "@/lib/types";
import { ProjectThumb } from "@/components/projects/ProjectThumb";
import { StatusLabel } from "@/components/projects/StatusLabel";
import { TagList } from "@/components/ui/Tag";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { safeHref } from "@/lib/utils";
import { Morph } from "@/components/ui/Morph";

export function FeaturedProject({ project, index }: { project: ProjectDTO; index: number }) {
  const demo = safeHref(project.links.demo);
  return (
    <section className="shell section-y" aria-labelledby="featured-title">
      <SectionHeader no="01" label="Featured work" title="Satu proyek, dibaca dengan saksama." />
      <div className="grid-12 mt-12 gap-y-8 md:mt-16">
        <Link
          href={`/projects/${project.slug}`}
          className="group col-span-4 md:col-span-8 lg:col-span-7"
          aria-label={`Buka case study ${project.title}`}
          data-reveal
        >
          <Morph name={`project-thumb-${project.slug}`}>
            <ProjectThumb
              project={project}
              index={index}
              priority
              className="aspect-[16/10] border border-line transition-[border-color] duration-300 group-hover:border-acid"
            />
          </Morph>
        </Link>
        <div className="col-span-4 flex flex-col md:col-span-8 lg:col-span-4 lg:col-start-9" data-reveal>
          <div className="flex items-center justify-between">
            <span className="label">{project.category}</span>
            <StatusLabel status={project.status} />
          </div>
          <Morph name={`project-title-${project.slug}`}>
            <h3 id="featured-title" className="h2 mt-5">
              {project.title}
            </h3>
          </Morph>
          <p className="mt-5 text-fg-2">{project.summary}</p>
          <TagList items={project.tech} className="mt-6" />
          <div className="mt-auto flex flex-wrap gap-x-6 gap-y-3 pt-10">
            <ButtonLink href={`/projects/${project.slug}`} variant="outline">
              Read case study
            </ButtonLink>
            {demo && (
              <ButtonLink href={demo} variant="ghost" data-track={`demo:${project.slug}`}>
                Live
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
