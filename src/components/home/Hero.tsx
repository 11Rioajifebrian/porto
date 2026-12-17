import { SITE } from "@/lib/site";
import type { SettingsDTO } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { LocalTime } from "@/components/site/LocalTime";
import { StatusDot } from "@/components/ui/StatusDot";
import { ButtonLink } from "@/components/ui/Button";
import { HeroVisual } from "./HeroVisual";

export function Hero({ settings }: { settings: SettingsDTO }) {
  const { profile, availability } = settings;
  const [first, ...rest] = profile.name.toUpperCase().split(" ");
  const line1 = [first, rest.length > 1 ? rest[0] : ""].filter(Boolean).join(" ");
  const line2 = rest.length > 1 ? rest.slice(1).join(" ") : rest.join(" ");

  return (
    <section aria-labelledby="hero-name" className="relative">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />

      <div className="shell relative pt-24 md:pt-28">
        {/* Strip metadata */}
        <div className="label flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-line pb-3">
          <span className="text-fg">RAF/00 — INDEX</span>
          <span className="hidden md:inline">Personal developer platform</span>
          <span className="hidden sm:inline">
            {profile.location.split(",")[0]} {SITE.coordinates}
          </span>
          <LocalTime className="ml-auto" />
        </div>

        {/* Nama — elemen tipografi dominan */}
        <h1 id="hero-name" className="display-xl pt-8 md:pt-12" aria-label={profile.name}>
          <span className="block" aria-hidden="true">
            {line1}
          </span>
          <span className="grid-12 items-end" aria-hidden="true">
            <span className="mono col-span-4 mb-2 hidden self-end text-[0.6875rem] font-normal uppercase leading-snug tracking-[0.12em] text-fg-3 lg:col-span-3 lg:block">
              {profile.role.split("/").map((r) => (
                <span key={r} className="block">
                  {r.trim()}
                </span>
              ))}
            </span>
            <span className="col-span-4 md:col-span-8 md:pl-[12%] lg:col-span-9 lg:pl-0">
              {line2}
              <span className="text-acid">.</span>
            </span>
          </span>
        </h1>

        {/* Figur — Hyperspeed terkurung di dalam bingkai editorial */}
        <figure className="mt-8 md:mt-12">
          <div className="relative h-[34svh] min-h-[220px] overflow-hidden border border-line md:h-[38svh]">
            <HeroVisual />
            <div
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#0b0b0c_0%,transparent_22%,transparent_70%,#0b0b0c_100%)]"
              aria-hidden="true"
            />
          </div>
          <figcaption className="label mt-3 flex justify-between gap-4">
            <span>Fig. 01 — Hyperspeed / WebGL</span>
            <span className="hidden sm:inline">Tahan klik untuk akselerasi</span>
          </figcaption>
        </figure>

        {/* Equator */}
        <div className="relative mt-14 md:mt-20">
          <div className="equator" style={{ ["--equator-w" as string]: "100%" }} />
          <span className="label absolute -top-6 right-0 text-acid">0°00′ — Equator</span>
        </div>

        {/* Pernyataan + intro */}
        <div className="grid-12 gap-y-10 py-12 md:py-20">
          <p className="display col-span-4 md:col-span-8 lg:col-span-7">{profile.headline}</p>
          <div className="col-span-4 flex flex-col gap-8 md:col-span-5 md:col-start-4 lg:col-span-4 lg:col-start-9 lg:pt-3">
            <p className="lede">{profile.intro}</p>
            <div className="flex items-start gap-3 border-t border-line pt-4">
              <StatusDot status={availability.status} className="mt-2" />
              <div>
                <p className="text-sm text-fg">{availability.label}</p>
                {(availability.note || availability.updatedAt) && (
                  <p className="mono mt-1 text-[0.6875rem] text-fg-3">
                    {availability.note}
                    {availability.note && availability.updatedAt ? " · " : ""}
                    {availability.updatedAt ? `updated ${formatDate(availability.updatedAt)}` : ""}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <ButtonLink href="/projects">Selected works</ButtonLink>
              <ButtonLink href="/contact" variant="ghost">
                Start a project
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
