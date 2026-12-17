import type { TimelineDTO } from "@/lib/types";
import { safeHref } from "@/lib/utils";

const TYPE: Record<TimelineDTO["type"], string> = {
  education: "Education",
  experience: "Experience",
  certification: "Certification",
  milestone: "Milestone",
};

export function Timeline({ entries }: { entries: TimelineDTO[] }) {
  const sorted = [...entries].sort((a, b) => (b.start || "").localeCompare(a.start || "") || a.order - b.order);
  return (
    <ol className="relative">
      {sorted.map((e) => {
        const link = safeHref(e.link);
        return (
          <li key={e.id} className="grid grid-cols-[88px_1fr] gap-4 border-t border-line py-7 md:grid-cols-[160px_1fr] md:gap-8" data-reveal>
            <div>
              <p className="mono text-2xl leading-none tracking-[-0.03em] md:text-4xl">{e.start || "—"}</p>
              {e.end && e.end !== e.start && <p className="mono mt-1 text-xs text-fg-3">→ {e.end}</p>}
            </div>
            <div>
              <p className="label">
                <span className="text-acid">●</span> {TYPE[e.type]}
                {e.location && ` · ${e.location}`}
              </p>
              <h3 className="h3 mt-2">{e.title}</h3>
              {e.org && <p className="mt-1 text-fg-2">{e.org}</p>}
              {e.description && <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-fg-2">{e.description}</p>}
              {link && (
                <a href={link} target="_blank" rel="noopener noreferrer" className="mono mt-3 inline-block text-xs text-acid underline-offset-4 hover:underline">
                  Credential ↗
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
