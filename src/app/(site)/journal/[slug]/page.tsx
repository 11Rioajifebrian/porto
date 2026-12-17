import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, getArticles } from "@/lib/data/public";
import { renderMarkdown } from "@/lib/markdown";
import { SITE, SITE_URL } from "@/lib/site";
import { formatDate, safeHref } from "@/lib/utils";
import { Toc } from "@/components/journal/Toc";
import { Arrow } from "@/components/ui/Arrow";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  // Bila DB tidak terjangkau saat build, halaman tetap dirender on-demand saat diminta.
  const items = await getArticles().catch(() => []);
  return items.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: "Article not found" };
  return {
    title: a.title,
    description: a.excerpt,
    alternates: { canonical: `/journal/${a.slug}` },
    openGraph: {
      type: "article",
      title: a.title,
      description: a.excerpt,
      publishedTime: a.publishedAt ?? undefined,
      tags: a.tags,
      images: a.coverImage && a.coverImage.startsWith("/") ? [a.coverImage] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  const { html, toc } = await renderMarkdown(article.content);

  const all = await getArticles();
  const related = all
    .filter((a) => a.slug !== article.slug)
    .map((a) => ({ a, score: (a.category === article.category ? 2 : 0) + a.tags.filter((t) => article.tags.includes(t)).length }))
    .filter((r) => r.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, 3)
    .map((r) => r.a);

  const cover = safeHref(article.coverImage);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { "@type": "Person", name: SITE.name, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/journal/${article.slug}`,
    keywords: article.tags.join(", "),
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="shell pt-28 md:pt-36">
        <div className="label flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-line pb-3">
          <Link href="/journal" className="inline-flex items-center gap-2 text-fg hover:text-acid">
            <Arrow dir="left" className="size-3" /> Journal
          </Link>
          <span className="text-acid">{article.category}</span>
          <span className="ml-auto">
            {formatDate(article.publishedAt)} · {article.readingTime} min read
          </span>
        </div>
        <div className="grid-12 pb-10 pt-10 md:pb-14 md:pt-16">
          <h1 className="col-span-4 text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.045em] md:col-span-8 lg:col-span-9">
            {article.title}
          </h1>
          {article.excerpt && <p className="lede col-span-4 mt-6 md:col-span-6 lg:col-span-6">{article.excerpt}</p>}
        </div>
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" className="mb-4 aspect-[16/7] w-full border border-line object-cover" />
        )}
      </header>

      <div className="shell grid-12 gap-y-10 pt-8 md:pt-12">
        <aside className="col-span-4 md:col-span-8 lg:col-span-3 lg:order-2 lg:col-start-10">
          <div className="flex flex-col gap-8 lg:sticky lg:top-24">
            {toc.length > 1 && <Toc items={toc} />}
            {article.tags.length > 0 && (
              <div>
                <p className="label mb-2">Tags</p>
                <p className="mono text-xs leading-relaxed text-fg-2">{article.tags.map((t) => `#${t}`).join("  ")}</p>
              </div>
            )}
          </div>
        </aside>
        <div className="col-span-4 md:col-span-8 lg:order-1 lg:col-span-8 lg:col-start-2">
          <div className="prose-raf" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="shell mt-24 border-t border-line pt-6" aria-label="Artikel terkait">
          <p className="label mb-6">Related</p>
          <ul className="grid gap-px bg-line md:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug} className="bg-ink-950">
                <Link href={`/journal/${r.slug}`} className="group flex h-full flex-col gap-3 py-5 md:pr-6">
                  <span className="label text-acid">{r.category}</span>
                  <span className="h3 transition-colors group-hover:text-acid">{r.title}</span>
                  <span className="mono mt-auto text-xs text-fg-3">{r.readingTime} min</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
