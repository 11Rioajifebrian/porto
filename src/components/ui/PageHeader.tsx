import type { ReactNode } from "react";
import { SITE } from "@/lib/site";
import { LocalTime } from "@/components/site/LocalTime";

/**
 * Header halaman: strip metadata (kode halaman · koordinat · jam lokal),
 * judul display, intro asimetris, lalu equator rule sebagai penutup.
 */
export function PageHeader({
  code,
  title,
  intro,
  meta,
}: {
  code: string; // contoh "02 — WORKS"
  title: ReactNode;
  intro?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <header className="shell pt-28 md:pt-36">
      <div className="label flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-line pb-3">
        <span className="text-fg">RAF/{code}</span>
        <span className="hidden sm:inline">Pontianak {SITE.coordinates}</span>
        <LocalTime className="ml-auto" />
      </div>
      <div className="grid-12 gap-y-8 pb-12 pt-10 md:pb-16 md:pt-14">
        <h1 className="display col-span-4 md:col-span-8 lg:col-span-9">
          {title}
        </h1>
        {(intro || meta) && (
          <div className="col-span-4 flex flex-col gap-6 md:col-span-5 md:col-start-4 lg:col-span-5 lg:col-start-8">
            {intro && <div className="lede">{intro}</div>}
            {meta}
          </div>
        )}
      </div>
      <div className="equator" style={{ ["--equator-w" as string]: "18%" }} />
    </header>
  );
}
