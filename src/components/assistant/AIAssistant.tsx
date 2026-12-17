"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChatTranscript, type ChatConfig } from "./ChatTranscript";

const CONFIG: ChatConfig = {
  api: "/api/chat",
  assistantLabel: "RAF / AI",
  placeholder: "Tanya tentang proyek atau skill…",
  intro:
    "Asisten AI yang menjawab pertanyaan tentang proyek, skill, dan pengalaman Rio — berdasarkan data yang ada di situs ini.",
  suggestions: [
    { label: "Proyek apa yang paling menonjol?", text: "Proyek apa saja yang paling menonjol dari Rio?" },
    { label: "Teknologi apa yang dikuasai?", text: "Teknologi apa saja yang Rio kuasai?" },
    { label: "Ceritakan tentang sistem pencarian", text: "Ceritakan tentang proyek sistem pencarian yang pernah Rio buat." },
    { label: "Bagaimana cara menghubungi Rio?", text: "Bagaimana cara menghubungi Rio untuk kolaborasi?" },
  ],
};

export function AIAssistant() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("raf:open-assistant", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("raf:open-assistant", onOpen);
    };
  }, []);

  // Halaman Curhat punya chat-nya sendiri; sembunyikan tombol agar tidak bertumpuk.
  if (pathname.startsWith("/lab/curhat")) return null;

  return (
    <div className="no-print fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 md:bottom-6 md:right-6">
      <AnimatePresence>
        {open && (
          <motion.section
            id="ai-assistant"
            role="dialog"
            aria-label="AI Assistant"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, clipPath: "inset(100% 0 0 0)" }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, clipPath: "inset(0% 0 0 0)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, clipPath: "inset(100% 0 0 0)" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[min(560px,calc(100dvh-7rem))] w-[calc(100vw-2rem)] flex-col border border-line-2 bg-ink-900 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] sm:w-[400px]"
          >
            <header className="flex items-center justify-between border-b border-line px-5 py-3">
              <div className="flex items-center gap-3">
                <span className="size-1.5 rounded-full bg-acid" aria-hidden="true" />
                <span className="label text-fg">AI Assistant</span>
                <span className="label hidden sm:inline">Gemini · fallback ×5</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="label grid min-h-9 min-w-9 place-items-center hover:text-fg"
                aria-label="Tutup AI Assistant"
              >
                ESC
              </button>
            </header>
            <ChatTranscript config={CONFIG} className="flex-1" autoFocus />
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="ai-assistant"
        className="group flex min-h-12 items-center gap-3 border border-line-2 bg-ink-900/90 px-4 backdrop-blur transition-colors hover:border-acid"
      >
        <span className="relative flex size-2" aria-hidden="true">
          <span className="absolute inset-0 animate-ping rounded-full bg-acid opacity-50 [animation-duration:2.4s]" />
          <span className="relative size-2 rounded-full bg-acid" />
        </span>
        <span className="mono text-[0.6875rem] uppercase tracking-[0.12em] text-fg group-hover:text-acid">
          {open ? "Close" : "Ask AI"}
        </span>
      </button>
    </div>
  );
}
