import { getProjects, getSettings, getSkills, getTimeline } from "@/lib/data/public";
import { toTerminalData } from "@/lib/data/terminal";
import { Hero } from "@/components/home/Hero";
import { FeaturedProject } from "@/components/home/FeaturedProject";
import { Capabilities } from "@/components/home/Capabilities";
import { Journey } from "@/components/home/Journey";
import { Terminal } from "@/components/terminal/Terminal";
import { ProjectIndex } from "@/components/projects/ProjectIndex";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ButtonLink } from "@/components/ui/Button";
import { SITE, SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function HomePage() {
  const [settings, projects, skills, timeline] = await Promise.all([
    getSettings(),
    getProjects(),
    getSkills(),
    getTimeline(),
  ]);

  const featured = projects.find((p) => p.featured) ?? projects[0];
  const featuredIndex = featured ? projects.indexOf(featured) : 0;
  const rest = projects.filter((p) => p !== featured).slice(0, 6);
  const known = new Set([...skills.map((s) => s.name), ...projects.flatMap((p) => p.tech)].map((t) => t.toLowerCase()));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: settings.profile.name,
    jobTitle: settings.profile.role,
    url: SITE_URL,
    email: settings.profile.email ? `mailto:${settings.profile.email}` : undefined,
    address: { "@type": "PostalAddress", addressLocality: settings.profile.location },
    alumniOf: timeline.filter((t) => t.type === "education").map((t) => ({ "@type": "CollegeOrUniversity", name: t.org })),
    knowsAbout: skills.map((s) => s.name),
    sameAs: Object.values(settings.profile.socials).filter((v) => /^https?:/.test(v)),
    description: SITE.description,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Hero settings={settings} />
      {featured && <FeaturedProject project={featured} index={featuredIndex} />}
      <Capabilities known={known} />
      <Journey entries={timeline} />

      <section id="terminal" className="shell section-y" aria-label="Developer terminal">
        <SectionHeader no="04" label="Terminal" title="Atau, jelajahi lewat command line." />
        <div className="grid-12 mt-12 gap-y-6 md:mt-16">
          <div className="col-span-4 md:col-span-3 lg:col-span-3">
            <p className="text-sm text-fg-2">
              Terminal ini membaca data yang sama dengan situs — proyek, skill, dan kontak dari CMS.
            </p>
            <p className="mono mt-4 text-xs text-fg-3">
              try: <span className="text-acid">projects</span> → <span className="text-acid">open 1</span>
            </p>
          </div>
          <div className="col-span-4 md:col-span-5 lg:col-span-8 lg:col-start-5" data-reveal>
            <Terminal data={toTerminalData(settings, projects, skills, timeline)} />
          </div>
        </div>
      </section>

      {rest.length > 0 && (
        <section className="shell section-y" aria-label="Index of works">
          <SectionHeader
            no="05"
            label="Index"
            title="Index of works."
            aside={<ButtonLink href="/projects" variant="ghost">All {projects.length}</ButtonLink>}
          />
          <div className="mt-12 md:mt-16">
            <ProjectIndex projects={rest} />
          </div>
        </section>
      )}
    </>
  );
}
