import type { Metadata } from "next";
import Image from "next/image";
import { getProjects, getSettings, getSkills, getTimeline } from "@/lib/data/public";
import { ABOUT_STORY, CAPABILITIES } from "@/lib/content/seed";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SkillMatrix } from "@/components/about/SkillMatrix";
import { Timeline } from "@/components/about/Timeline";
import { ButtonLink } from "@/components/ui/Button";
import { pad } from "@/lib/utils";
import portrait from "../../../../public/images/Profile.jpg";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "About — Behind the Code",
  description: "Profil, pendidikan, perjalanan belajar teknologi, dan fokus pengembangan Rio Aji Febrian.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [settings, projects, skills, timeline] = await Promise.all([getSettings(), getProjects(), getSkills(), getTimeline()]);

  // Statistik dihitung dari data, bukan angka hardcode.
  const tech = new Set([...skills.map((s) => s.name), ...projects.flatMap((p) => p.tech)].map((t) => t.toLowerCase()));
  const years = timeline.map((t) => Number.parseInt(t.start, 10)).filter(Number.isFinite);
  const since = years.length ? Math.min(...years) : null;
  const stats = [
    { k: "Published works", v: pad(projects.length) },
    { k: "Technologies used", v: pad(tech.size) },
    ...(since ? [{ k: "Learning since", v: String(since) }] : []),
  ];
  const experience = timeline.filter((t) => t.type !== "education" && t.type !== "certification");
  const education = timeline.filter((t) => t.type === "education");
  const certs = timeline.filter((t) => t.type === "certification");

  return (
    <>
      <PageHeader
        code="01 — ABOUT"
        title={
          <>
            Behind
            <br />
            the code<span className="text-acid">.</span>
          </>
        }
        intro={settings.profile.intro}
      />

      <section className="shell grid-12 gap-y-12 pt-12 md:pt-20">
        <figure className="col-span-4 md:col-span-3 lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <div className="relative aspect-[3/4] overflow-hidden border border-line">
              <Image
                src={portrait}
                alt={`${settings.profile.name}, dari belakang, memandang hutan hujan berkabut`}
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 30vw, (min-width: 768px) 35vw, 100vw"
                className="object-cover grayscale-[35%]"
                priority
              />
            </div>
            <figcaption className="label mt-3 flex justify-between">
              <span>Fig. 02 — Away from the screen</span>
              <span>{settings.profile.location.split(",")[0]}</span>
            </figcaption>
          </div>
        </figure>

        <div className="col-span-4 md:col-span-5 lg:col-span-7 lg:col-start-6">
          {ABOUT_STORY.map((s, i) => (
            <div key={s.label} className="grid gap-3 border-t border-line py-8 md:grid-cols-[140px_1fr] md:gap-8" data-reveal>
              <p className="label">
                <span className="text-acid">{pad(i + 1)}</span> {s.label}
              </p>
              <p className={i === ABOUT_STORY.length - 1 ? "text-2xl font-medium leading-snug tracking-[-0.02em]" : "text-lg leading-relaxed text-fg"}>
                {s.body}
              </p>
            </div>
          ))}

          <dl className="grid grid-cols-2 border-y border-line md:grid-cols-3" data-reveal>
            {stats.map((s, i) => (
              <div key={s.k} className={`py-6 ${i > 0 ? "border-l border-line pl-5" : ""}`}>
                <dd className="mono text-4xl tracking-[-0.04em] md:text-5xl">{s.v}</dd>
                <dt className="label mt-2">{s.k}</dt>
              </div>
            ))}
          </dl>

          <div className="mt-16">
            <p className="label mb-5">Fokus pengembangan</p>
            <ol className="grid gap-px bg-line sm:grid-cols-2">
              {CAPABILITIES.map((c) => (
                <li key={c.no} className="bg-ink-950 p-5 pl-0 sm:pr-6 sm:[&:nth-child(even)]:pl-6">
                  <p className="mono text-xs text-acid">{c.no}</p>
                  <p className="mt-2 font-semibold">{c.title}</p>
                  <p className="mt-1 text-sm text-fg-2">{c.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="shell section-y">
        <SectionHeader no="02" label="Timeline" title="Perjalanan karier & pendidikan." />
        <div className="grid-12 mt-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-9 lg:col-start-4">
            <Timeline entries={[...experience, ...education]} />
          </div>
        </div>
      </section>

      {certs.length > 0 && (
        <section className="shell pb-[var(--section-y)]">
          <SectionHeader no="03" label="Certifications" title="Sertifikasi." />
          <div className="grid-12 mt-12">
            <div className="col-span-4 md:col-span-8 lg:col-span-9 lg:col-start-4">
              <Timeline entries={certs} />
            </div>
          </div>
        </section>
      )}

      <section className="shell pb-8">
        <SectionHeader
          no={certs.length ? "04" : "03"}
          label="Toolkit"
          title="Teknologi yang dipakai sehari-hari."
          aside={<ButtonLink href="/resume" variant="ghost">Resume</ButtonLink>}
        />
        <div className="grid-12 mt-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-9 lg:col-start-4">
            <SkillMatrix skills={skills} />
            <p className="mono mt-6 text-xs text-fg-3">Tingkatan adalah penilaian diri: Core ≥ 80 · Proficient ≥ 65 · Working.</p>
          </div>
        </div>
      </section>
    </>
  );
}
