"use client";

import { useState, useTransition } from "react";
import { previewMarkdown } from "@/app/admin/_actions/content";
import { cn } from "@/lib/utils";

/** Textarea Markdown dengan tab preview yang dirender server (Shiki + sanitasi yang sama dengan halaman publik). */
export function MarkdownField({
  name,
  defaultValue,
  rows = 8,
  placeholder,
  invalid,
}: {
  name: string;
  defaultValue?: string;
  rows?: number;
  placeholder?: string;
  invalid?: boolean;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [html, setHtml] = useState("");
  const [pending, start] = useTransition();

  const showPreview = () => {
    setTab("preview");
    start(async () => setHtml(await previewMarkdown(value)));
  };

  return (
    <div className="border border-line-2">
      <div className="flex items-center gap-1 border-b border-line bg-ink-900 px-2">
        {(["write", "preview"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => (t === "preview" ? showPreview() : setTab("write"))}
            className={cn("label min-h-8 px-2", tab === t ? "text-fg" : "hover:text-fg")}
          >
            {t}
          </button>
        ))}
        <span className="mono ml-auto text-[0.625rem] text-fg-3">markdown · {value.length}</span>
      </div>
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        className={cn("afield !border-0", tab === "preview" && "hidden")}
      />
      {tab === "preview" && (
        <div className="min-h-32 p-4">
          {pending ? (
            <p className="label">Rendering…</p>
          ) : html ? (
            <div className="prose-raf is-compact" dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <p className="text-sm text-fg-3">Kosong.</p>
          )}
        </div>
      )}
    </div>
  );
}
