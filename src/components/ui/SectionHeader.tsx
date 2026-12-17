import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Header section editorial: nomor § + label mono di kolom kiri (3 kolom),
 * judul di kolom kanan. Pola ini menggantikan "judul di tengah" yang generik.
 */
export function SectionHeader({
  no,
  label,
  title,
  aside,
  className,
  id,
}: {
  no: string;
  label: string;
  title?: ReactNode;
  aside?: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <header className={cn("grid-12 gap-y-6 border-t border-line pt-5", className)} data-reveal>
      <div className="col-span-4 flex items-baseline gap-4 md:col-span-2 lg:col-span-3">
        <span className="mono text-xs text-acid">§{no}</span>
        <span className="label">{label}</span>
      </div>
      {title && (
        <h2 id={id} className="h2 col-span-4 md:col-span-6 lg:col-span-7">
          {title}
        </h2>
      )}
      {aside && <div className="col-span-4 md:col-span-8 lg:col-span-2 lg:text-right">{aside}</div>}
    </header>
  );
}
