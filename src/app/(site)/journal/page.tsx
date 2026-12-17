import type { Metadata } from "next";
import { Suspense } from "react";
import { getArticles } from "@/lib/data/public";
import { PageHeader } from "@/components/ui/PageHeader";
import { ArticleRows, JournalList } from "@/components/journal/JournalList";
import { EmptyState } from "@/components/ui/EmptyState";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Tech Journal",
  description: "Catatan dan artikel teknis Rio Aji Febrian: information retrieval, OCR, jaringan, web development, dan database.",
  alternates: { canonical: "/journal" },
};

export default async function JournalPage() {
  const articles = await getArticles();
  return (
    <>
      <PageHeader
        code="04 — JOURNAL"
        title={
          <>
            Tech
            <br />
            journal<span className="text-acid">.</span>
          </>
        }
        intro="Catatan teknis dari proyek dan eksperimen — ditulis supaya orang lain (dan saya di masa depan) tidak perlu mengulang dari nol."
      />
      <section className="shell pt-12 md:pt-16">
        {articles.length === 0 ? (
          <EmptyState code="FIRST ENTRY PENDING" title="Belum ada artikel yang terbit.">
            Journal ini baru dibuka. Artikel pertama akan muncul di sini.
          </EmptyState>
        ) : (
          <Suspense fallback={<ArticleRows articles={articles} />}>
            <JournalList articles={articles} />
          </Suspense>
        )}
      </section>
    </>
  );
}
