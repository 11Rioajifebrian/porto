import type { Metadata } from "next";
import Link from "next/link";
import { CurhatChat } from "@/components/lab/CurhatChat";
import { Arrow } from "@/components/ui/Arrow";

export const metadata: Metadata = {
  title: "EXP-001 — Curhat",
  description: "Eksperimen AI: teman ngobrol empatik berbasis Gemini dengan fallback multi-model.",
  alternates: { canonical: "/lab/curhat" },
};

export default function CurhatPage() {
  return (
    <div className="shell pt-28 md:pt-36">
      <div className="label flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-line pb-3">
        <Link href="/lab" className="inline-flex items-center gap-2 text-fg hover:text-acid">
          <Arrow dir="left" className="size-3" /> Lab
        </Link>
        <span>EXP-001 · AI Exploration · Active</span>
      </div>

      <div className="grid-12 gap-y-10 pt-10 md:pt-14">
        <div className="col-span-4 md:col-span-8 lg:col-span-4">
          <h1 className="display">
            Curhat<span className="text-acid">.</span>
          </h1>
          <p className="lede mt-6">
            Teman ngobrol virtual yang hangat dan tidak menghakimi. Eksperimen tentang persona, panjang balasan yang adaptif,
            dan protokol keselamatan dalam percakapan AI.
          </p>
          <dl className="mono mt-8 grid grid-cols-2 gap-4 border-t border-line pt-4 text-xs">
            <div>
              <dt className="text-fg-3">Model</dt>
              <dd className="mt-1 text-fg-2">Gemini, fallback ×5</dd>
            </div>
            <div>
              <dt className="text-fg-3">Stack</dt>
              <dd className="mt-1 text-fg-2">AI SDK · streaming</dd>
            </div>
          </dl>
          <p className="mt-8 border-l-2 border-warn pl-3 text-xs leading-relaxed text-fg-2">
            Ini eksperimen AI, bukan layanan profesional. Jika kamu sedang dalam krisis atau berpikir untuk menyakiti diri sendiri,
            hubungi orang terdekat atau layanan darurat 112 / 119 ext. 8.
          </p>
        </div>
        <div className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-6">
          <CurhatChat />
        </div>
      </div>
    </div>
  );
}
