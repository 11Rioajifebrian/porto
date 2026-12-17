import { cn } from "@/lib/utils";

/** Tag teknologi: teks mono dalam kurung siku — tanpa ikon, tanpa pill. */
export function Tag({ children, active, className }: { children: string; active?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "mono inline-flex items-center whitespace-nowrap text-[0.6875rem] uppercase tracking-[0.08em]",
        active ? "text-acid" : "text-fg-2",
        className,
      )}
    >
      <span aria-hidden="true" className="text-fg-3">[</span>
      <span className="px-[0.35em]">{children}</span>
      <span aria-hidden="true" className="text-fg-3">]</span>
    </span>
  );
}

export function TagList({ items, className, max }: { items: string[]; className?: string; max?: number }) {
  const shown = max ? items.slice(0, max) : items;
  return (
    <ul className={cn("flex flex-wrap gap-x-3 gap-y-1", className)} aria-label="Teknologi">
      {shown.map((t) => (
        <li key={t}>
          <Tag>{t}</Tag>
        </li>
      ))}
      {max && items.length > max && (
        <li className="mono text-[0.6875rem] text-fg-3">+{items.length - max}</li>
      )}
    </ul>
  );
}
