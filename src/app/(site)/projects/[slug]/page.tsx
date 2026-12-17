import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getProjects } from "@/lib/data/public";
import { renderMarkdown } from "@/lib/markdown";
import { CASE_STUDY_FIELDS, PROJECT_STATUS_LABEL } from "@/lib/types";
import { SITE, SITE_URL } from "@/lib/site";
import { pad, safeHref } from "@/lib/utils";
import { ProjectThumb } from "@/components/projects/ProjectThumb";
import { TagList } from "@/components/ui/Tag";
import { ButtonLink } from "@/components/ui/Button";
import { Arrow } from "@/components/ui/Arrow";
import { Morph } from "@/components/ui/Morph";
import { LocalTime } from "@/components/site/LocalTime";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  // Bila DB tidak terjangkau saat build, halaman tetap dirender on-demand saat diminta.
  const items = await getProjects().catch(() => []);
  return items.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found" };
  const image = project.thumbnail.startsWith("/") ? project.thumbnail : undefined;
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { title: project.title, description: project.summary, type: "article", images: image ? [image] : undefined },
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const prev = projects[index - 1] ?? projects[projects.length - 1];
  const next = projects[index + 1] ?? projects[0];

  const sections = await Promise.all(
    CASE_STUDY_FIELDS.filter((f) => project.caseStudy[f.key]?.trim()).map(async (f) => ({
      ...f,
      html: (await renderMarkdown(project.caseStudy[f.key] as string)).html,
    })),
  );

  const demo = safeHref(project.links.demo);
  const repo = safeHref(project.links.repo);
  const meta = [
    { k: "Category", v: project.category },
    { k: "Year", v: project.year },
    { k: "Status", v: PROJECT_STATUS_LABEL[project.status] },
  ].filter((m) => m.v);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary,
    url: `${SITE_URL}/projects/${project.slug}`,
    author: { "@type": "Person", name: SITE.name },
    keywords: project.tech.join(", "),
    ...(project.year ? { dateCreated: project.year } : {}),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <header className="shell pt-28 md:pt-36">
        <div className="label flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-line pb-3">
          <Link href="/projects" className="inline-flex items-center gap-2 text-fg hover:text-acid">
            <Arrow dir="left" className="size-3" /> Works
          </Link>
          <span>
            RAF/02.{pad(index + 1)} — Case study
          </span>
          <LocalTime className="ml-auto" />
        </div>

        <div className="grid-12 gap-y-8 pb-10 pt-10 md:pb-14 md:pt-14">
          <Morph name={`project-title-${project.slug}`}>
            <h1 className="display col-span-4 md:col-span-8 lg:col-span-9">{project.title}</h1>
          </Morph>
          <p className="lede col-span-4 md:col-span-6 md:col-start-3 lg:col-span-5 lg:col-start-8">{project.summary}</p>
        </div>
      </header>

      <div className="shell">
        <Morph name={`project-thumb-${project.slug}`}>
          <ProjectThumb
            project={project}
            index={index}
            priority
            sizes="(min-width: 1440px) 1360px, 100vw"
            className="aspect-[4/3] border border-line md:aspect-[16/8]"
          />
        </Morph>
      </div>

      <div className="shell grid-12 gap-y-12 pt-12 md:pt-20">
        {/* Sidebar metadata — sticky di desktop */}
        <aside className="col-span-4 md:col-span-8 lg:col-span-3" aria-label="Detail proyek">
          <div className="flex flex-col gap-8 lg:sticky lg:top-24">
            {meta.length > 0 && (
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4 lg:grid-cols-1">
                {meta.map((m) => (
                  <div key={m.k} className="border-t border-line pt-3">
                    <dt className="label">{m.k}</dt>
                    <dd className="mt-1 text-sm">{m.v}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="border-t border-line pt-3">
              <p className="label mb-3">Stack</p>
              <TagList items={project.tech} />
            </div>
            {(demo || repo) && (
              <div className="flex flex-col items-start gap-1 border-t border-line pt-3">
                {demo && (
                  <ButtonLink href={demo} variant="ghost" data-track={`demo:${project.slug}`}>
                    Live demo
                  </ButtonLink>
                )}
                {repo && (
                  <ButtonLink href={repo} variant="ghost" data-track={`repo:${project.slug}`}>
                    Repository
                  </ButtonLink>
                )}
              </div>
            )}
            {sections.length > 2 && (
              <nav aria-label="Bagian case study" className="hidden border-t border-line pt-3 lg:block">
                <p className="label mb-3">Contents</p>
                <ol className="space-y-1.5 text-sm">
                  {sections.map((s, i) => (
                    <li key={s.key}>
                      <a href={`#${s.key}`} className="text-fg-2 hover:text-fg">
                        <span className="mono mr-2 text-[0.625rem] text-fg-3">{pad(i + 1)}</span>
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>
        </aside>

        <div className="col-span-4 md:col-span-8 lg:col-span-8 lg:col-start-5">
          {sections.length === 0 ? (
            <div className="border-t border-line pt-6">
              <p className="label mb-4">
                <span className="text-acid">01</span> — Overview
              </p>
              <p className="max-w-[60ch] text-lg leading-relaxed text-fg">{project.summary}</p>
              <p className="mono mt-10 text-xs text-fg-3">Case study lengkap sedang didokumentasikan.</p>
            </div>
          ) : (
            sections.map((s, i) => (
              <section key={s.key} id={s.key} className="grid scroll-mt-24 gap-4 border-t border-line pb-14 pt-6 md:grid-cols-[180px_1fr] md:gap-10" data-reveal>
                <h2 className="label">
                  <span className="text-acid">{pad(i + 1)}</span> — {s.label}
                </h2>
                <div className="prose-raf is-compact" dangerouslySetInnerHTML={{ __html: s.html }} />
              </section>
            ))
          )}

          {project.gallery.length > 0 && (
            <section aria-label="Screenshots" className="border-t border-line pt-6">
              <h2 className="label mb-6">Screenshots</h2>
              <div className="grid gap-6 md:grid-cols-2">
                {project.gallery.filter((g) => safeHref(g.src)).map((g, i) => (
                  <figure key={g.src + i} className={i % 3 === 0 ? "md:col-span-2" : ""}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={g.src} alt={g.caption || `${project.title} — screenshot ${i + 1}`} loading="lazy" className="w-full border border-line" />
                    {g.caption && <figcaption className="mono mt-2 text-xs text-fg-3">{g.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {projects.length > 1 && (
        <nav aria-label="Proyek lain" className="shell mt-20 grid grid-cols-2 border-t border-line md:mt-32">
          {[
            { p: prev, label: "Previous", dir: "left" as const },
            { p: next, label: "Next", dir: "right" as const },
          ].map(({ p, label, dir }) => (
            <Link
              key={label}
              href={`/projects/${p.slug}`}
              className={`group flex flex-col gap-3 py-8 md:py-12 ${dir === "right" ? "items-end border-l border-line pl-4 text-right" : "pr-4"}`}
            >
              <span className="label inline-flex items-center gap-2">
                {dir === "left" && <Arrow dir="left" className="size-3" />}
                {label}
                {dir === "right" && <Arrow className="size-3" />}
              </span>
              <span className="h3 transition-colors group-hover:text-acid">{p.title}</span>
            </Link>
          ))}
        </nav>
      )}
    </article>
  );
}
