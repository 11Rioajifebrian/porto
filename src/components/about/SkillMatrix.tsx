import type { SkillDTO } from "@/lib/types";
import { SKILL_CATEGORIES } from "@/lib/types";

export function tier(level: number) {
  if (level >= 80) return "Core";
  if (level >= 65) return "Proficient";
  return "Working";
}

/** Matriks skill per kategori. Level adalah penilaian diri — ditampilkan sebagai tingkatan, bukan persentase. */
export function SkillMatrix({ skills }: { skills: SkillDTO[] }) {
  const known = SKILL_CATEGORIES as readonly string[];
  const cats = [...new Set(skills.map((s) => s.category))].sort(
    (a, b) => (known.indexOf(a) + 1 || 99) - (known.indexOf(b) + 1 || 99),
  );
  return (
    <div className="grid gap-x-10 gap-y-10 md:grid-cols-2">
      {cats.map((cat) => (
        <div key={cat}>
          <p className="label mb-3 flex justify-between border-b border-line pb-2">
            <span className="text-fg">{cat}</span>
            <span>{skills.filter((s) => s.category === cat).length}</span>
          </p>
          <ul>
            {skills
              .filter((s) => s.category === cat)
              .map((s) => {
                const ticks = Math.max(1, Math.round(s.level / 20));
                return (
                  <li key={s.id} className="flex items-center justify-between gap-4 border-b border-line py-2.5 text-sm">
                    <span>{s.name}</span>
                    <span className="flex items-center gap-3">
                      <span className="mono text-[0.6875rem] uppercase tracking-[0.08em] text-fg-3">{tier(s.level)}</span>
                      <span className="flex gap-[3px]" aria-label={`Tingkat ${ticks} dari 5`}>
                        {Array.from({ length: 5 }, (_, i) => (
                          <span key={i} className={i < ticks ? "h-2.5 w-1 bg-acid" : "h-2.5 w-1 bg-ink-700"} />
                        ))}
                      </span>
                    </span>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </div>
  );
}
