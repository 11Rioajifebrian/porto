import type { Metadata } from "next";
import { getPublicFeedback, getSettings } from "@/lib/data/public";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ContactForm } from "@/components/contact/ContactForm";
import { Guestbook } from "@/components/contact/Guestbook";
import { StatusDot } from "@/components/ui/StatusDot";
import { formatDate, safeHref } from "@/lib/utils";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Contact",
  description: "Hubungi Rio Aji Febrian untuk kolaborasi, pekerjaan, atau pertanyaan teknis.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [settings, feedback] = await Promise.all([getSettings(), getPublicFeedback()]);
  const { profile, availability } = settings;
  const channels = [
    { label: "Email", value: profile.email, href: profile.email ? `mailto:${profile.email}` : "" },
    { label: "GitHub", value: profile.socials.github.replace(/^https?:\/\/(www\.)?/, ""), href: profile.socials.github },
    { label: "LinkedIn", value: profile.socials.linkedin.replace(/^https?:\/\/(www\.)?/, ""), href: profile.socials.linkedin },
    { label: "Instagram", value: profile.socials.instagram.replace(/^https?:\/\/(www\.)?/, ""), href: profile.socials.instagram },
    {
      label: "WhatsApp",
      value: profile.socials.whatsapp ? `+${profile.socials.whatsapp}` : "",
      href: profile.socials.whatsapp ? `https://wa.me/${profile.socials.whatsapp}` : "",
    },
  ].filter((c) => c.value && safeHref(c.href));

  return (
    <>
      <PageHeader
        code="06 — CONTACT"
        title={
          <>
            Let&apos;s build
            <br />
            something<span className="text-acid">.</span>
          </>
        }
        intro="Untuk kolaborasi, peluang kerja, atau sekadar diskusi teknis — tulis pesan di bawah. Pesan masuk langsung ke inbox saya."
      />

      <section className="shell grid-12 gap-y-14 pt-12 md:pt-20">
        <aside className="col-span-4 flex flex-col gap-10 md:col-span-8 lg:col-span-4">
          <div className="border-t border-line pt-4">
            <p className="label mb-3">Availability</p>
            <p className="flex items-center gap-3 text-lg">
              <StatusDot status={availability.status} />
              {availability.label}
            </p>
            {availability.note && <p className="mt-2 text-sm text-fg-2">{availability.note}</p>}
            {availability.updatedAt && <p className="mono mt-2 text-[0.6875rem] text-fg-3">updated {formatDate(availability.updatedAt)}</p>}
          </div>
          <div>
            <p className="label mb-1">Channels</p>
            <ul>
              {channels.map((c) => (
                <li key={c.label} className="border-b border-line">
                  <a
                    href={c.href}
                    target={c.href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    data-track={`contact:${c.label}`}
                    className="group flex min-h-14 items-center justify-between gap-4 py-3"
                  >
                    <span className="label w-24 shrink-0">{c.label}</span>
                    <span className="min-w-0 flex-1 truncate text-sm text-fg transition-colors group-hover:text-acid">{c.value}</span>
                    <span className="text-fg-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-acid" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="mono text-xs text-fg-3">
            {profile.location} · UTC+7
          </p>
        </aside>

        <div className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-6">
          <p className="label mb-8 border-t border-line pt-4">
            <span className="text-acid">§</span> Write a message
          </p>
          <ContactForm whatsapp={profile.socials.whatsapp} />
        </div>
      </section>

      <section className="shell section-y">
        <SectionHeader no="02" label="Guestbook" title="Kritik & saran untuk situs ini." />
        <div className="mt-12">
          <Guestbook entries={feedback} />
        </div>
      </section>
    </>
  );
}
