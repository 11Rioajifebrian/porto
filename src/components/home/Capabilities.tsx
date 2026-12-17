import Link from "next/link";
import { CAPABILITIES } from "@/lib/content/seed";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** Domain kemampuan; teknologi hanya ditampilkan bila benar-benar ada di skills atau proyek. */
export function Capabilities({ known }: { known: Set<string> }) {
  return (
    <section className="shell section-y" aria-label="Selected capabilities">
      <SectionHeader no="02" label="Capabilities" title="Dari antarmuka sampai kabel jaringan." />
      <ol className="mt-12 md:mt-16">
        {CAPABILITIES.map((c, i) => {
          const tech = c.keywords.filter((k) => known.has(k.toLowerCase()));
          return (
            <li
              key={c.no}
              className="grid-12 gap-y-3 border-t border-line py-8 last:border-b md:py-10"
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}
            >
              <span className="mono col-span-1 text-xs text-acid md:col-span-1">{c.no}</span>
              <h3 className="h3 col-span-3 md:col-span-3 lg:col-span-4">{c.title}</h3>
              <p className="col-span-4 text-fg-2 md:col-span-4 md:col-start-5 lg:col-span-4 lg:col-start-6">{c.body}</p>
              <ul className="col-span-4 flex flex-wrap gap-x-3 gap-y-1 md:col-span-4 md:col-start-5 lg:col-span-3 lg:col-start-10 lg:justify-end">
                {tech.map((t) => (
                  <li key={t}>
                    <Link
                      href={`/projects?tech=${encodeURIComponent(t)}`}
                      className="mono text-[0.6875rem] uppercase tracking-[0.08em] text-fg-3 transition-colors hover:text-acid"
                    >
                      {t}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
