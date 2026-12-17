"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { ArticleDTO } from "@/lib/types";
import { cn, formatDate, pad } from "@/lib/utils";
import { EmptyState } from "@/components/ui/EmptyState";

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

export function JournalList({ articles }: { articles: ArticleDTO[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const category = params.get("category") ?? "";
  const [q, setQ] = useState(params.get("q") ?? "");

  // Sinkronkan query ke URL (debounced) agar bisa dibagikan.
  useEffect(() => {
    const id = setTimeout(() => {
      const sp = new URLSearchParams(params.toString());
      if (q.trim()) sp.set("q", q.trim());
      else sp.delete("q");
      const next = sp.toString();
      if (next !== params.toString()) router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
    }, 250);
    return () => clearTimeout(id);
  }, [q, params, pathname, router]);

  const setCategory = (c: string) => {
    const sp = new URLSearchParams(params.toString());
    if (c) sp.set("category", c);
    else sp.delete("category");
    router.replace(sp.toString() ? `${pathname}?${sp}` : pathname, { scroll: false });
  };

  const categories = [...new Set(articles.map((a) => a.category))].sort();
  const tokens = norm(q).split(/\s+/).filter(Boolean);
  const shown = articles.filter((a) => {
    if (category && a.category !== category) return false;
    const hay = norm(`${a.title} ${a.excerpt} ${a.category} ${a.tags.join(" ")}`);
    return tokens.every((t) => hay.includes(t));
  });

  return (
    <div className="grid-12 gap-y-10">
      <aside className="col-span-4 md:col-span-8 lg:col-span-3">
        <div className="flex flex-col gap-8 lg:sticky lg:top-24">
          <div>
            <label htmlFor="journal-search" className="label mb-2 block">
              Search
            </label>
            <input
              id="journal-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="BM25, OCR, MikroTik…"
              className="field"
            />
          </div>
          {categories.length > 0 && (
            <fieldset>
              <legend className="label mb-3">Category</legend>
              <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-0">
                {["", ...categories].map((c) => (
                  <li key={c || "all"}>
                    <button
                      type="button"
                      aria-pressed={category === c}
                      onClick={() => setCategory(c)}
                      className={cn(
                        "flex min-h-10 w-full items-center justify-between gap-4 border px-3 text-left text-sm lg:border-0 lg:border-l-2",
                        category === c ? "border-acid text-fg" : "border-line-2 text-fg-2 hover:text-fg lg:border-transparent",
                      )}
                    >
                      {c || "All"}
                      <span className="mono text-[0.6875rem] text-fg-3">
                        {pad(c ? articles.filter((a) => a.category === c).length : articles.length)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </fieldset>
          )}
        </div>
      </aside>

      <div className="col-span-4 md:col-span-8 lg:col-span-9">
        <p className="label mb-6" aria-live="polite">
          {pad(shown.length)} / {pad(articles.length)} entries
        </p>
        {shown.length === 0 ? (
          <EmptyState code="0 RESULTS" title={`Tidak ada artikel yang cocok dengan “${q}”.`} />
        ) : (
          <ArticleRows articles={shown} />
        )}
      </div>
    </div>
  );
}

/** Daftar artikel tanpa state — juga dipakai sebagai fallback Suspense agar daftar ada di HTML server. */
export function ArticleRows({ articles }: { articles: ArticleDTO[] }) {
  return (
    <ol className="border-t border-line">
      {articles.map((a) => (
        <li key={a.slug} className="border-b border-line">
          <Link href={`/journal/${a.slug}`} className="group grid gap-3 py-7 md:grid-cols-[150px_1fr_auto] md:gap-8">
            <span className="mono text-xs text-fg-3">{formatDate(a.publishedAt)}</span>
            <span>
              <span className="label text-acid">{a.category}</span>
              <span className="mt-2 block text-[1.5rem] font-semibold leading-tight tracking-[-0.025em] transition-colors group-hover:text-acid md:text-[1.75rem]">
                {a.title}
              </span>
              {a.excerpt && <span className="mt-2 block max-w-2xl text-fg-2">{a.excerpt}</span>}
            </span>
            <span className="mono text-xs text-fg-3">{a.readingTime} min</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
