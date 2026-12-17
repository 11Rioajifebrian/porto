import type { Metadata } from "next";
import { getProjects, getSettings, getSkills, getTimeline } from "@/lib/data/public";
import { SITE_URL } from "@/lib/site";
import { safeHref } from "@/lib/utils";
import type { TimelineDTO } from "@/lib/types";
import { ButtonLink } from "@/components/ui/Button";
import { PrintButton } from "@/components/resume/PrintButton";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Resume",
  description: "Resume profesional Rio Aji Febrian — ringkasan, skill teknis, pendidikan, pengalaman, dan proyek.",
  alternates: { canonical: "/resume" },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 border-t border-black/15 py-6 md:grid-cols-[150px_1fr] md:gap-8 print:grid-cols-[120px_1fr] print:gap-6 print:py-4">
      <h2 className="mono text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-black/55">{title}</h2>
      <div>{children}</div>
    </section>
  );
}

function Entries({ items }: { items: TimelineDTO[] }) {
  return (
    <ul className="space-y-4">
      {items.map((e) => (
        <li key={e.id} className="break-inside-avoid">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <p className="font-semibold">
              {e.title}
              {e.org && <span className="font-normal text-black/70"> — {e.org}</span>}
            </p>
            <p className="mono text-xs text-black/60">{[e.start, e.end].filter(Boolean).join(" – ")}</p>
          </div>
          {e.description && <p className="mt-1 text-sm leading-relaxed text-black/75">{e.description}</p>}
        </li>
      ))}
    </ul>
  );
}

export default async function ResumePage() {
  const [settings, projects, skills, timeline] = await Promise.all([getSettings(), getProjects(), getSkills(), getTimeline()]);
  const { profile, resume } = settings;
  const pdf = safeHref(resume.pdfUrl);
  const byCat = new Map<string, string[]>();
  skills.forEach((s) => byCat.set(s.category, [...(byCat.get(s.category) ?? []), s.name]));
  const sortDesc = (a: TimelineDTO, b: TimelineDTO) => (b.start || "").localeCompare(a.start || "");
  const experience = timeline.filter((t) => t.type === "experience").sort(sortDesc);
  const education = timeline.filter((t) => t.type === "education").sort(sortDesc);
  const certs = timeline.filter((t) => t.type === "certification").sort(sortDesc);
  const selected = [...projects.filter((p) => p.featured), ...projects.filter((p) => !p.featured)].slice(0, 6);
  const contacts = [
    profile.email,
    profile.socials.github.replace(/^https?:\/\/(www\.)?/, ""),
    profile.socials.linkedin.replace(/^https?:\/\/(www\.)?/, ""),
    SITE_URL.replace(/^https?:\/\//, ""),
  ].filter(Boolean);

  return (
    <div className="shell pt-28 md:pt-36 print:p-0">
      <div className="no-print mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-line pb-6">
        <div>
          <p className="label">RAF/05 — RESUME</p>
          <h1 className="h2 mt-3">Resume, satu halaman.</h1>
          <p className="mt-2 max-w-xl text-sm text-fg-2">Dirancang untuk dibaca cepat oleh recruiter dan dicetak rapi ke A4.</p>
        </div>
        {pdf ? (
          <ButtonLink href={pdf} download data-track="resume:pdf">
            Download PDF
          </ButtonLink>
        ) : (
          <PrintButton />
        )}
      </div>

      <article className="print-sheet mx-auto max-w-[900px] bg-paper px-6 py-10 text-paper-ink shadow-[0_40px_100px_-40px_rgba(0,0,0,0.9)] md:px-14 md:py-14">
        <header className="flex flex-wrap items-end justify-between gap-6 pb-6">
          <div>
            <h2 className="text-[clamp(2rem,5vw,3.25rem)] font-bold leading-none tracking-[-0.04em]">{profile.name}</h2>
            <p className="mt-2 text-lg text-black/70">{profile.role}</p>
          </div>
          <ul className="mono space-y-0.5 text-right text-xs text-black/70">
            <li>{profile.location}</li>
            {contacts.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </header>

        {resume.summary && (
          <Section title="Summary">
            <p className="leading-relaxed">{resume.summary}</p>
          </Section>
        )}

        {byCat.size > 0 && (
          <Section title="Technical skills">
            <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[120px_1fr]">
              {[...byCat].map(([cat, names]) => (
                <div key={cat} className="contents">
                  <dt className="font-semibold">{cat}</dt>
                  <dd className="text-black/75">{names.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </Section>
        )}

        {experience.length > 0 && (
          <Section title="Experience">
            <Entries items={experience} />
          </Section>
        )}

        {selected.length > 0 && (
          <Section title="Projects">
            <ul className="space-y-3">
              {selected.map((p) => (
                <li key={p.slug} className="break-inside-avoid">
                  <p className="font-semibold">
                    {p.title}
                    {p.year && <span className="mono ml-2 text-xs font-normal text-black/55">{p.year}</span>}
                  </p>
                  <p className="text-sm leading-relaxed text-black/75">{p.summary}</p>
                  <p className="mono mt-0.5 text-[0.6875rem] text-black/55">{p.tech.join(" · ")}</p>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {education.length > 0 && (
          <Section title="Education">
            <Entries items={education} />
          </Section>
        )}

        {certs.length > 0 && (
          <Section title="Certifications">
            <Entries items={certs} />
          </Section>
        )}
      </article>
    </div>
  );
}
