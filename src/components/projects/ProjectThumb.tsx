import Image from "next/image";
import type { ProjectDTO } from "@/lib/types";
import { cn, pad } from "@/lib/utils";

/**
 * Thumbnail proyek. Bila belum ada screenshot, tampilkan "plate" tipografis —
 * jujur bahwa belum ada gambar, tanpa mockup palsu.
 */
export function ProjectThumb({
  project,
  index,
  className,
  priority,
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  project: Pick<ProjectDTO, "title" | "thumbnail" | "category" | "tech" | "slug">;
  index?: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const src = project.thumbnail;
  return (
    <div className={cn("relative overflow-hidden bg-ink-850", className)}>
      {src ? (
        src.startsWith("/") ? (
          <Image
            src={src}
            alt={`Tampilan ${project.title}`}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover object-top"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={`Tampilan ${project.title}`}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className="absolute inset-0 size-full object-cover object-top"
          />
        )
      ) : (
        <div className="absolute inset-0 flex flex-col justify-between p-5 md:p-7" aria-hidden="true">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 0.05) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
          <span className="label relative">{project.category || "Project"}</span>
          <span className="relative text-[clamp(3rem,9vw,7rem)] font-bold leading-none tracking-[-0.06em] text-ink-700">
            {index !== undefined ? pad(index + 1) : project.title.slice(0, 2).toUpperCase()}
          </span>
          <span className="mono relative truncate text-[0.6875rem] uppercase tracking-[0.08em] text-fg-3">
            {project.tech.join(" / ")}
          </span>
        </div>
      )}
    </div>
  );
}
