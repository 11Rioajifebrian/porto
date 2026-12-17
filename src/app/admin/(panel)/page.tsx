import Link from "next/link";
import { adminOverview, adminProjects, adminSettings, projectGaps } from "@/lib/data/admin";
import { PageTitle, DbUnavailable } from "@/components/admin/PageTitle";
import { BarChart } from "@/components/admin/BarChart";
import { SeedButton } from "@/components/admin/SeedButton";

export const dynamic = "force-dynamic";

function TopList({ title, rows, empty }: { title: string; rows: [string, number][]; empty: string }) {
  return (
    <div>
      <p className="label mb-2">{title}</p>
      {rows.length === 0 ? (
        <p className="text-sm text-fg-3">{empty}</p>
      ) : (
        <ul className="text-sm">
          {rows.map(([k, v]) => (
            <li key={k} className="flex justify-between gap-4 border-b border-line py-1.5">
              <span className="truncate text-fg-2">{k}</span>
              <span className="mono text-fg">{v}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default async function AdminOverview() {
  let data;
  try {
    const [overview, projects, { settings, exists }] = await Promise.all([adminOverview(), adminProjects(), adminSettings()]);
    data = { overview, projects, settings, exists };
  } catch (err) {
    return (
      <>
        <PageTitle title="Overview" />
        <DbUnavailable error={err} />
      </>
    );
  }
  const { overview, projects, settings, exists } = data;
  const c = overview.counts;
  const empty = c.projects === 0 && c.skills === 0;
  const incomplete = projects.map((p) => ({ p, ...projectGaps(p) })).filter((x) => x.gaps.length).sort((a, b) => a.completeness - b.completeness);
  const profileGaps = [
    !settings.profile.socials.linkedin && "URL LinkedIn",
    !settings.resume.pdfUrl && "PDF resume (opsional — fallback: cetak halaman)",
  ].filter(Boolean) as string[];

  return (
    <>
      <PageTitle title="Overview" description="Ringkasan konten, pesan, dan trafik situs. Semua angka berasal dari database." />

      {(empty || !exists) && (
        <section className="mb-10 border border-dashed border-line-2 p-5">
          <p className="font-medium">Database masih kosong.</p>
          <p className="mb-4 mt-1 text-sm text-fg-2">
            Impor konten awal (proyek, skill, pendidikan, lab, dan pengaturan dari situs lama). Aman dijalankan berulang — data yang sudah ada tidak ditimpa.
          </p>
          <SeedButton />
        </section>
      )}

      <dl className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
        {[
          { k: "New messages", v: c.newMessages, href: "/admin/messages" },
          { k: "Projects", v: c.projects, href: "/admin/projects" },
          { k: "Articles live / draft", v: `${c.articles} / ${c.drafts}`, href: "/admin/articles" },
          { k: "Views (30d)", v: overview.totalViews, href: "#traffic" },
        ].map((s) => (
          <Link key={s.k} href={s.href} className="bg-ink-950 p-5 hover:bg-ink-900">
            <dd className="mono text-3xl tracking-[-0.03em]">{s.v}</dd>
            <dt className="label mt-1">{s.k}</dt>
          </Link>
        ))}
      </dl>

      <section id="traffic" className="mt-10 grid gap-10 xl:grid-cols-[1.6fr_1fr]">
        <div>
          <p className="label mb-3">Pageviews — 30 hari (first-party, tanpa cookie)</p>
          {overview.totalViews === 0 ? (
            <p className="border border-dashed border-line-2 p-6 text-sm text-fg-3">
              Belum ada data kunjungan. Data muncul setelah situs dikunjungi (bot & halaman admin tidak dihitung).
            </p>
          ) : (
            <BarChart data={overview.days} />
          )}
          <p className="mt-3 text-xs text-fg-3">
            Statistik pengunjung unik, negara, dan perangkat tersedia di Vercel Web Analytics (dashboard Vercel).
          </p>
        </div>
        <div className="grid gap-8">
          <TopList title="Top pages" rows={overview.topPages} empty="—" />
          <TopList title="Outbound clicks" rows={overview.topOutbound} empty="Belum ada klik keluar." />
        </div>
      </section>

      <section className="mt-10 grid gap-10 md:grid-cols-2">
        <TopList title="Terminal commands" rows={overview.topTerminal} empty="Belum ada perintah dijalankan." />
        <TopList title="Search queries" rows={overview.topSearch} empty="Belum ada pencarian." />
      </section>

      <section className="mt-12">
        <p className="label mb-3">Perlu dilengkapi</p>
        {profileGaps.length > 0 && (
          <p className="mb-4 text-sm text-fg-2">
            Profil: {profileGaps.join(" · ")} —{" "}
            <Link href="/admin/settings" className="text-acid underline-offset-4 hover:underline">
              Settings
            </Link>
          </p>
        )}
        {incomplete.length === 0 ? (
          <p className="text-sm text-fg-3">Semua proyek lengkap.</p>
        ) : (
          <ul className="border-t border-line text-sm">
            {incomplete.map(({ p, gaps, completeness }) => (
              <li key={p.id} className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line py-2.5 md:grid-cols-[240px_1fr_80px]">
                <Link href={`/admin/projects/${p.id}`} className="truncate hover:text-acid">
                  {p.title}
                </Link>
                <span className="hidden truncate text-xs text-fg-3 md:block">{gaps.join(" · ")}</span>
                <span className="flex items-center gap-2">
                  <span className="h-1 w-12 bg-ink-700">
                    <span className="block h-1 bg-acid" style={{ width: `${completeness}%` }} />
                  </span>
                  <span className="mono text-[0.6875rem] text-fg-3">{completeness}%</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
