"use client";

import { ChatTranscript, type ChatConfig } from "@/components/assistant/ChatTranscript";

const CONFIG: ChatConfig = {
  api: "/api/curhat",
  assistantLabel: "Teman curhat",
  placeholder: "Ketik ceritamu…",
  intro: "Hai! Aku di sini buat dengerin kamu. Mau mulai dari mana?",
  suggestions: [
    { label: "Lagi sedih nih", text: "Aku lagi sedih banget hari ini, butuh teman cerita." },
    { label: "Pengen curhat", text: "Aku pengen curhat tentang sesuatu yang lagi ganggu pikiran aku." },
    { label: "Lagi stress", text: "Aku lagi stress banget, banyak hal yang bikin pusing." },
    { label: "Overthinking", text: "Aku lagi overthinking parah, pikiran aku kemana-mana." },
    { label: "Masalah hati", text: "Aku lagi ada masalah soal perasaan, boleh cerita?" },
    { label: "Kesel sama orang", text: "Aku lagi kesel banget sama seseorang, boleh dengerin?" },
  ],
};

export function CurhatChat() {
  return (
    <div className="flex h-[min(680px,calc(100dvh-9rem))] flex-col border border-line-2 bg-ink-900">
      <div className="flex items-center gap-3 border-b border-line px-5 py-3">
        <span className="size-1.5 rounded-full bg-acid" aria-hidden="true" />
        <span className="label text-fg">Session</span>
        <span className="label ml-auto">Tidak disimpan</span>
      </div>
      <ChatTranscript config={CONFIG} className="flex-1" />
    </div>
  );
}
