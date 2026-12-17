"use client";

import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ProjectDTO } from "@/lib/types";
import { pad } from "@/lib/utils";
import { ProjectThumb } from "./ProjectThumb";
import { StatusLabel } from "./StatusLabel";
import { Arrow } from "@/components/ui/Arrow";
import { Morph } from "@/components/ui/Morph";

/**
 * Index proyek bergaya tabel editorial. Di desktop, preview gambar mengikuti kursor
 * (transisi gambar yang memberi konteks tanpa memaksa grid kartu).
 */
export function ProjectIndex({ projects, startIndex = 0 }: { projects: ProjectDTO[]; startIndex?: number }) {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const onMove = (e: MouseEvent) => {
    const r = wrap.current?.getBoundingClientRect();
    if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };

  const hovered = hover !== null ? projects[hover] : null;

  return (
    <div ref={wrap} className="relative" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <div className="label hidden grid-cols-12 gap-6 border-b border-line pb-3 md:grid">
        <span className="col-span-1">No.</span>
        <span className="col-span-5">Project</span>
        <span className="col-span-3">Category</span>
        <span className="col-span-1">Year</span>
        <span className="col-span-2 text-right">Status</span>
      </div>
      <ol>
        {projects.map((p, i) => (
          <li key={p.slug} className="border-b border-line" data-reveal style={{ ["--reveal-delay" as string]: `${Math.min(i, 6) * 40}ms` }}>
            <Link
              href={`/projects/${p.slug}`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 gap-y-2 py-5 md:grid-cols-12 md:gap-6 md:py-6"
            >
              <span className="mono text-xs text-fg-3 group-hover:text-acid md:col-span-1">{pad(startIndex + i + 1)}</span>
              <span className="min-w-0 md:col-span-5">
                <Morph name={`project-title-${p.slug}`}>
                  <span className="block w-fit text-xl font-semibold leading-tight tracking-[-0.025em] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-2 md:text-[1.75rem]">
                    {p.title}
                  </span>
                </Morph>
                <span className="mt-1.5 line-clamp-2 block max-w-xl text-sm text-fg-2 md:hidden">{p.summary}</span>
              </span>
              <Arrow className="text-fg-3 transition-colors group-hover:text-acid md:hidden" />
              <span className="col-start-2 text-sm text-fg-2 md:col-span-3 md:col-start-auto">{p.category}</span>
              <span className="mono hidden text-sm text-fg-2 md:col-span-1 md:block">{p.year || "—"}</span>
              <span className="col-start-2 md:col-span-2 md:col-start-auto md:text-right">
                <StatusLabel status={p.status} />
              </span>
            </Link>
          </li>
        ))}
      </ol>

      {!reduce && (
        <AnimatePresence>
          {hovered && (
            <motion.div
              key="preview"
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-10 hidden w-[340px] lg:block"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1, x: pos.x + 28, y: pos.y - 110 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 380, damping: 34, mass: 0.5, opacity: { duration: 0.15 } }}
            >
              <ProjectThumb
                project={hovered}
                index={startIndex + (hover ?? 0)}
                className="aspect-[16/10] border border-line-2"
                sizes="340px"
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
