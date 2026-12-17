import Link from "next/link";
import { PAGES, SITE } from "@/lib/site";
import type { SettingsDTO } from "@/lib/types";
import { StatusDot } from "@/components/ui/StatusDot";
import { Arrow } from "@/components/ui/Arrow";
import { safeHref } from "@/lib/utils";

export function Footer({ settings }: { settings: SettingsDTO }) {
  const { profile, availability } = settings;
  const socials = [
    { label: "GitHub", href: profile.socials.github },
    { label: "LinkedIn", href: profile.socials.linkedin },
    { label: "Instagram", href: profile.socials.instagram },
    { label: "WhatsApp", href: profile.socials.whatsapp ? `https://wa.me/${profile.socials.whatsapp}` : "" },
  ].filter((s) => safeHref(s.href));
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-24 border-t border-line bg-ink-950 md:mt-40">
      <div className="shell section-y !pb-10">
        <div className="grid-12 gap-y-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-8">
            <p className="label mb-6">
              <span className="text-acid">§</span> Start a conversation
            </p>
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className="group inline-flex max-w-full items-end gap-3 break-all text-[clamp(1.6rem,5.4vw,4.75rem)] font-semibold leading-[0.95] tracking-[-0.045em] transition-colors hover:text-acid"
              >
                {profile.email}
                <Arrow dir="up-right" className="mb-[0.3em] hidden size-6 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 sm:block" />
              </a>
            )}
            <p className="mt-6 flex items-center gap-3 text-sm text-fg-2">
              <StatusDot status={availability.status} />
              {availability.label}
            </p>
          </div>

          <nav aria-label="Footer" className="col-span-2 md:col-span-4 lg:col-span-2">
            <p className="label mb-4">Index</p>
            <ul className="space-y-1.5 text-sm">
              {PAGES.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="link-u text-fg-2 hover:text-fg">
                    <span className="mono mr-2 text-[0.625rem] text-fg-3">{p.no}</span>
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 md:col-span-4 lg:col-span-2">
            <p className="label mb-4">Elsewhere</p>
            <ul className="space-y-1.5 text-sm">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-track={`footer:${s.label}`}
                    className="link-u text-fg-2 hover:text-fg"
                  >
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="label mt-16 flex flex-col gap-2 border-t border-line pt-5 md:flex-row md:items-center md:justify-between">
          <span>
            © {year} {SITE.name}
          </span>
          <span>Pontianak · {SITE.coordinates} · On the equator</span>
          <span>Schibsted Grotesk / JetBrains Mono · Next.js</span>
        </div>
      </div>
    </footer>
  );
}
