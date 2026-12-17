"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";

export interface ChatConfig {
  api: string;
  assistantLabel: string;
  placeholder: string;
  intro: string;
  suggestions: { label: string; text: string }[];
}

const MAX_INPUT = 1000;

/**
 * Transkrip chat bergaya editorial (label mono per giliran, tanpa bubble).
 * Dipakai oleh AI Assistant (floating) dan halaman /lab/curhat.
 */
export function ChatTranscript({ config, className, autoFocus }: { config: ChatConfig; className?: string; autoFocus?: boolean }) {
  const transport = useMemo(() => new DefaultChatTransport({ api: config.api }), [config.api]);
  const { messages, sendMessage, status, error, clearError } = useChat({ transport });
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const send = (text: string) => {
    const t = text.trim().slice(0, MAX_INPUT);
    if (!t || busy) return;
    if (error) clearError();
    sendMessage({ text: t });
    setInput("");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  const inputId = `${config.api.replace(/\W/g, "")}-input`;

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex flex-col gap-5">
            <p className="text-sm leading-relaxed text-fg-2">{config.intro}</p>
            <ul className="flex flex-col border-t border-line">
              {config.suggestions.map((s, i) => (
                <li key={s.label} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => send(s.text)}
                    className="group flex min-h-11 w-full items-center gap-3 py-2 text-left text-sm text-fg-2 transition-colors hover:text-fg"
                  >
                    <span className="mono text-[0.625rem] text-fg-3 group-hover:text-acid">{String(i + 1).padStart(2, "0")}</span>
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="flex flex-col gap-5">
            {messages.map((m) => (
              <li key={m.id} className={cn("flex flex-col gap-1.5", m.role === "user" && "items-end text-right")}>
                <span className={cn("label", m.role === "assistant" && "text-acid")}>
                  {m.role === "user" ? "You" : config.assistantLabel}
                </span>
                <div
                  className={cn(
                    "max-w-[92%] whitespace-pre-wrap text-sm leading-relaxed",
                    m.role === "user" ? "border-r-2 border-acid pr-3 text-fg" : "text-fg-2",
                  )}
                >
                  {m.parts.map((part, i) => (part.type === "text" ? <span key={i}>{part.text}</span> : null))}
                </div>
              </li>
            ))}
            {status === "submitted" && (
              <li className="flex flex-col gap-1.5">
                <span className="label text-acid">{config.assistantLabel}</span>
                <span className="mono text-xs text-fg-3">
                  thinking<span className="animate-blink">_</span>
                </span>
              </li>
            )}
          </ol>
        )}
        {error && (
          <p role="alert" className="mt-5 border-l-2 border-danger pl-3 text-sm text-fg-2">
            Model AI sedang tidak tersedia atau batas permintaan tercapai. Coba lagi sebentar lagi.
          </p>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={onSubmit} className="flex items-end gap-2 border-t border-line p-3">
        <label htmlFor={inputId} className="sr-only">
          {config.placeholder}
        </label>
        <textarea
          id={inputId}
          ref={inputRef}
          value={input}
          maxLength={MAX_INPUT}
          rows={1}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          placeholder={config.placeholder}
          className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-fg placeholder:text-fg-3 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || busy}
          className="mono min-h-11 shrink-0 bg-acid px-4 text-[0.6875rem] uppercase tracking-[0.1em] text-acid-ink transition-colors hover:bg-fg disabled:bg-ink-800 disabled:text-fg-3"
        >
          {busy ? "…" : "Send"}
        </button>
      </form>
    </div>
  );
}
