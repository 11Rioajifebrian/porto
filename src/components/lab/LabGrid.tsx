"use client";

import Link from "next/link";
import { useState } from "react";
import { LAB_CATEGORIES, type LabDTO } from "@/lib/types";
import { cn, pad, safeHref } from "@/lib/utils";
import { EmptyState } from "@/components/ui/EmptyState";

function EntryLink({ href, slug, children }: { href: string; slug: string; children: React.ReactNode }) {
  if (!href) return <div className="flex h-full flex-col">{children}</div>;
  if (href.startsWith("/"))
    return (
      <Link href={href} className="group flex h-full flex-col">
        {children}
      </Link>
    );
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" data-track={`lab:${slug}`} className="group flex h-full flex-col">
      {children}
    </a>
  );
}

const STATUS: Record<LabDTO["status"], string> = { prototype: "Prototype", active: "Active", archived: "Archived" };

/** Lab sebagai "lembar spesimen": grid padat, tiap eksperimen punya kode. */
export function LabGrid({ entries }: { entries: LabDTO[] }) {
  const [cat, setCat] = useState<string>("");
  const counts = Object.fromEntries(LAB_CATEGORIES.map((c) => [c, entries.filter((e) => e.category === c).length]));
  const shown = cat ? entries.filter((e) => e.category === cat) : entries;

  return (
    <>
      <div role="group" aria-label="Filter kategori" className="mb-10 flex flex-wrap gap-x-1 gap-y-2 border-b border-line pb-4">
        {["", ...LAB_CATEGORIES].map((c) => {
          const n = c ? counts[c] : entries.length;
          return (
            <button
              key={c || "all"}
              type="button"
              aria-pressed={cat === c}
              disabled={!n}
              onClick={() => setCat(c)}
              className={cn(
                "inline-flex min-h-10 items-center gap-2 px-3 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-35",
                cat === c ? "bg-fg text-ink-950" : "text-fg-2 hover:text-fg",
              )}
            >
              {c || "All"}
              <span className="mono text-[0.625rem] opacity-60">{pad(n)}</span>
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <EmptyState code="NO EXPERIMENTS" title="Belum ada eksperimen di kategori ini." />
      ) : (
        <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((e) => {
            const href = safeHref(e.link);
            const repo = safeHref(e.repo);
            return (
              <li key={e.slug} id={e.slug} className="scroll-mt-28 bg-ink-950 transition-colors hover:bg-ink-900">
                <EntryLink href={href} slug={e.slug}>
                  <div className="flex items-center justify-between border-b border-line px-5 py-3">
                    <span className="mono text-xs text-acid">{e.code}</span>
                    <span className="label">
                      {STATUS[e.status]}
                      {e.date && ` · ${e.date}`}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <p className="label">{e.category}</p>
                    <h3 className="h3 transition-colors group-hover:text-acid">{e.title}</h3>
                    <p className="text-sm leading-relaxed text-fg-2">{e.summary}</p>
                    <p className="mono mt-auto pt-4 text-[0.6875rem] uppercase tracking-[0.06em] text-fg-3">{e.tech.join(" / ")}</p>
                  </div>
                  {(href || repo) && (
                    <div className="mono flex justify-between border-t border-line px-5 py-3 text-[0.6875rem] uppercase tracking-[0.08em] text-fg-2">
                      <span>{href ? (href.startsWith("/") ? "Open →" : "Visit ↗") : ""}</span>
                      {repo && <span>Repo ↗</span>}
                    </div>
                  )}
                </EntryLink>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
