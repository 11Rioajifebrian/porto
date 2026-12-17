"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { track } from "@/lib/track";

type SearchType = "page" | "project" | "article" | "skill" | "lab";
interface Item { type: SearchType; title: string; href: string; description: string; keywords: string }

const TYPE_LABEL: Record<SearchType, string> = {
  page: "Pages",
  project: "Projects",
  article: "Journal",
  skill: "Skills",
  lab: "Lab",
};
const ORDER: SearchType[] = ["page", "project", "article", "lab", "skill"];

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

function score(item: Item, tokens: string[]) {
  const title = norm(item.title);
  const hay = `${title} ${norm(item.description)} ${norm(item.keywords)}`;
  let total = 0;
  for (const t of tokens) {
    if (!hay.includes(t)) return 0;
    if (title.startsWith(t)) total += 6;
    else if (title.includes(t)) total += 4;
    else if (norm(item.keywords).includes(t)) total += 2;
    else total += 1;
  }
  return total;
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const restoreFocus = useRef<HTMLElement | null>(null);

  const load = useCallback(async () => {
    if (items) return;
    try {
      const res = await fetch("/api/search");
      const data = (await res.json()) as { items: Item[] };
      setItems(data.items ?? []);
      setFailed(!res.ok);
    } catch {
      setFailed(true);
      setItems([]);
    }
  }, [items]);

  const show = useCallback(() => {
    restoreFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
    void load();
  }, [load]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
    restoreFocus.current?.focus?.();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = /INPUT|TEXTAREA|SELECT/.test(target.tagName) || target.isContentEditable;
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (open) close();
        else show();
      } else if (e.key === "/" && !typing && !open) {
        e.preventDefault();
        show();
      }
    };
    const onOpen = () => show();
    window.addEventListener("keydown", onKey);
    window.addEventListener("raf:open-search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("raf:open-search", onOpen);
    };
  }, [open, show, close]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const results = useMemo(() => {
    if (!items) return [];
    const tokens = norm(query).split(/\s+/).filter(Boolean);
    if (!tokens.length) return items.filter((i) => i.type === "page" || i.type === "project").slice(0, 14);
    return items
      .map((i) => ({ i, s: score(i, tokens) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s || ORDER.indexOf(a.i.type) - ORDER.indexOf(b.i.type))
      .slice(0, 30)
      .map((r) => r.i);
  }, [items, query]);

  // Kelompokkan per tipe tetapi pertahankan indeks datar untuk navigasi keyboard
  const grouped = useMemo(() => {
    const byType = ORDER.map((t) => ({ type: t, rows: results.filter((r) => r.type === t) })).filter((g) => g.rows.length);
    let idx = 0;
    return byType.map((g) => ({ ...g, rows: g.rows.map((r) => ({ ...r, idx: idx++ })) }));
  }, [results]);
  const flat = grouped.flatMap((g) => g.rows);

  const go = (item: Item) => {
    if (query.trim()) track("search", query.trim().toLowerCase());
    close();
    router.push(item.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = flat[active];
      if (item) go(item);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      e.preventDefault(); // fokus tetap di dalam dialog
    }
  };

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-ink-950/80 px-3 pt-[12vh] backdrop-blur-sm" onMouseDown={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pencarian situs"
        className="w-full max-w-2xl border border-line-2 bg-ink-900 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-5">
          <span className="mono text-sm text-acid" aria-hidden="true">
            &gt;
          </span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={flat[active] ? `sr-${active}` : undefined}
            aria-autocomplete="list"
            placeholder="Cari proyek, artikel, skill, halaman…"
            className="h-14 flex-1 bg-transparent text-base text-fg placeholder:text-fg-3 focus:outline-none"
          />
          <kbd className="label hidden sm:inline">ESC</kbd>
        </div>

        <ul ref={listRef} id="search-results" role="listbox" className="max-h-[56vh] overflow-y-auto py-2">
          {items === null && <li className="label px-5 py-6">Memuat indeks…</li>}
          {items !== null && failed && items.length === 0 && (
            <li className="px-5 py-6 text-sm text-fg-2">Indeks pencarian sedang tidak tersedia.</li>
          )}
          {items !== null && !failed && flat.length === 0 && (
            <li className="px-5 py-6 text-sm text-fg-2">
              Tidak ada hasil untuk “<span className="text-fg">{query}</span>”.
            </li>
          )}
          {grouped.map((g) => (
            <li key={g.type} role="presentation">
              <p className="label px-5 pb-1 pt-3">{TYPE_LABEL[g.type]}</p>
              <ul role="group" aria-label={TYPE_LABEL[g.type]}>
                {g.rows.map((r) => (
                  <li
                    key={`${r.type}-${r.href}-${r.title}`}
                    id={`sr-${r.idx}`}
                    data-idx={r.idx}
                    role="option"
                    aria-selected={r.idx === active}
                    onMouseEnter={() => setActive(r.idx)}
                    onClick={() => go(r)}
                    className={cn(
                      "flex cursor-pointer items-baseline gap-4 border-l-2 px-5 py-2.5",
                      r.idx === active ? "border-acid bg-ink-800" : "border-transparent",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-fg">{r.title}</span>
                      {r.description && <span className="block truncate text-xs text-fg-3">{r.description}</span>}
                    </span>
                    {r.idx === active && <span className="mono text-[0.625rem] text-acid">↵</span>}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <div className="label flex gap-5 border-t border-line px-5 py-2.5">
          <span>↑↓ navigate</span>
          <span>↵ open</span>
          <span className="ml-auto hidden sm:inline">/ or Ctrl K</span>
        </div>
      </div>
    </div>
  );
}
