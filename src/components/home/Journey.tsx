import type { TimelineDTO } from "@/lib/types";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ButtonLink } from "@/components/ui/Button";

const TYPE: Record<TimelineDTO["type"], string> = {
  education: "Education",
  experience: "Experience",
  certification: "Certification",
  milestone: "Milestone",
};

export function Journey({ entries }: { entries: TimelineDTO[] }) {
  if (!entries.length) return null;
  const sorted = [...entries].sort((a, b) => (a.start || "").localeCompare(b.start || ""));
  return (
    <section className="shell section-y" aria-label="Development journey">
      <SectionHeader
        no="03"
        label="Journey"
        title="Perjalanan pengembangan."
        aside={<ButtonLink href="/about" variant="ghost">Full story</ButtonLink>}
      />
      <ol className="mt-12 grid grid-cols-1 border-l border-line md:mt-16 md:grid-cols-3 md:border-l-0 md:border-t">
        {sorted.map((e, i) => (
          <li key={e.id} className="relative pb-10 pl-6 md:pl-0 md:pr-8 md:pt-8" data-reveal style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}>
            <span className="absolute -left-[4.5px] top-1.5 size-2 bg-acid md:-top-[4.5px] md:left-0" aria-hidden="true" />
            <p className="mono text-[clamp(2rem,4vw,3.25rem)] font-medium leading-none tracking-[-0.04em] text-fg">
              {e.start}
              {e.end && e.end !== e.start && <span className="text-fg-3">—{e.end.slice(-2)}</span>}
            </p>
            <p className="label mt-4">{TYPE[e.type]}</p>
            <p className="mt-2 font-semibold">{e.title}</p>
            {e.org && <p className="text-sm text-fg-2">{e.org}</p>}
          </li>
        ))}
        <li className="relative pb-2 pl-6 md:pl-0 md:pt-8">
          <span className="absolute -left-[4.5px] top-1.5 size-2 border border-acid bg-ink-950 md:-top-[4.5px] md:left-0" aria-hidden="true" />
          <p className="mono text-[clamp(2rem,4vw,3.25rem)] font-medium leading-none tracking-[-0.04em] text-fg-3">Now</p>
          <p className="label mt-4">Ongoing</p>
          <p className="mt-2 font-semibold">Membangun & bereksperimen</p>
          <p className="text-sm text-fg-2">Lihat Lab dan Journal untuk catatan terbaru.</p>
        </li>
      </ol>
    </section>
  );
}
