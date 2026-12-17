"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ProjectDTO } from "@/lib/types";
import { cn, pad } from "@/lib/utils";
import { ProjectIndex } from "./ProjectIndex";
import { EmptyState } from "@/components/ui/EmptyState";

/**
 * Filter kategori + teknologi, tersinkron ke URL (?category=&tech=) sehingga
 * hasil filter bisa dibagikan dan tombol back/forward berfungsi.
 */
export function ProjectsExplorer({ projects }: { projects: ProjectDTO[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const category = params.get("category") ?? "";
  const techs = params.getAll("tech");

  const categories = useMemo(() => {
    const m = new Map<string, number>();
    projects.forEach((p) => p.category && m.set(p.category, (m.get(p.category) ?? 0) + 1));
    return [...m].sort((a, b) => b[1] - a[1]);
  }, [projects]);

  const allTech = useMemo(() => {
    const m = new Map<string, number>();
    projects.forEach((p) => p.tech.forEach((t) => m.set(t, (m.get(t) ?? 0) + 1)));
    return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [projects]);

  const lower = techs.map((t) => t.toLowerCase());
  const filtered = projects.filter(
    (p) =>
      (!category || p.category === category) &&
      lower.every((t) => p.tech.some((pt) => pt.toLowerCase() === t)),
  );

  const update = (next: { category?: string; techs?: string[] }) => {
    const sp = new URLSearchParams();
    const c = next.category ?? category;
    const ts = next.techs ?? techs;
    if (c) sp.set("category", c);
    ts.forEach((t) => sp.append("tech", t));
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const toggleTech = (t: string) =>
    update({ techs: lower.includes(t.toLowerCase()) ? techs.filter((x) => x.toLowerCase() !== t.toLowerCase()) : [...techs, t] });

  const active = Boolean(category || techs.length);

  return (
    <div className="grid-12 gap-y-10">
      <aside className="col-span-4 md:col-span-8 lg:col-span-3" aria-label="Filter proyek">
        <div className="flex flex-col gap-8 lg:sticky lg:top-24">
          <fieldset>
            <legend className="label mb-3">Category</legend>
            <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-0">
              {[["", projects.length] as [string, number], ...categories].map(([c, n]) => {
                const on = category === c;
                return (
                  <li key={c || "all"}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => update({ category: c })}
                      className={cn(
                        "group flex min-h-10 w-full items-center justify-between gap-4 border px-3 text-left text-sm transition-colors lg:border-0 lg:border-l-2 lg:px-3",
                        on ? "border-acid text-fg" : "border-line-2 text-fg-2 hover:text-fg lg:border-transparent",
                      )}
                    >
                      <span>{c || "All works"}</span>
                      <span className={cn("mono text-[0.6875rem]", on ? "text-acid" : "text-fg-3")}>{pad(n)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </fieldset>

          <fieldset>
            <legend className="label mb-3">Technology</legend>
            <ul className="flex flex-wrap gap-1.5">
              {allTech.map(([t]) => {
                const on = lower.includes(t.toLowerCase());
                return (
                  <li key={t}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleTech(t)}
                      className={cn(
                        "mono min-h-9 border px-2.5 text-[0.6875rem] uppercase tracking-[0.06em] transition-colors",
                        on ? "border-acid bg-acid text-acid-ink" : "border-line-2 text-fg-2 hover:border-fg hover:text-fg",
                      )}
                    >
                      {t}
                    </button>
                  </li>
                );
              })}
            </ul>
          </fieldset>

          {active && (
            <button type="button" onClick={() => update({ category: "", techs: [] })} className="label w-fit text-fg hover:text-acid">
              × Reset filter
            </button>
          )}
        </div>
      </aside>

      <div className="col-span-4 md:col-span-8 lg:col-span-9">
        <p className="label mb-6" aria-live="polite">
          Showing <span className="text-fg">{pad(filtered.length)}</span> / {pad(projects.length)} works
        </p>
        {filtered.length ? (
          <ProjectIndex projects={filtered} />
        ) : (
          <EmptyState code="0 RESULTS" title="Tidak ada proyek dengan kombinasi filter ini.">
            <button type="button" className="text-acid underline underline-offset-4" onClick={() => update({ category: "", techs: [] })}>
              Reset filter
            </button>
          </EmptyState>
        )}
      </div>
    </div>
  );
}
