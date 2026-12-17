import type { Metadata } from "next";
import { getLab } from "@/lib/data/public";
import { PageHeader } from "@/components/ui/PageHeader";
import { LabGrid } from "@/components/lab/LabGrid";
import { LAB_CATEGORIES } from "@/lib/types";
import { pad } from "@/lib/utils";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Developer Lab",
  description: "Eksperimen teknologi, prototype, dan proyek kecil: web, backend, database, networking, automation, dan AI.",
  alternates: { canonical: "/lab" },
};

export default async function LabPage() {
  const entries = await getLab();
  return (
    <>
      <PageHeader
        code="03 — LAB"
        title={
          <>
            Developer
            <br />
            lab<span className="text-acid">.</span>
          </>
        }
        intro="Tempat mencoba sebelum memakai: prototype, eksperimen teknis, dan proyek kecil. Tidak semuanya selesai — itu memang tujuannya."
        meta={
          <p className="mono border-t border-line pt-4 text-xs text-fg-3">
            {pad(entries.length)} experiments · {LAB_CATEGORIES.length} disciplines
          </p>
        }
      />
      <section className="shell pt-12 md:pt-16">
        <LabGrid entries={entries} />
      </section>
    </>
  );
}
