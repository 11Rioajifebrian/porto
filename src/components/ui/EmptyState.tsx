import type { ReactNode } from "react";

export function EmptyState({ code = "NULL", title, children }: { code?: string; title: string; children?: ReactNode }) {
  return (
    <div className="border border-dashed border-line-2 px-6 py-14 text-center md:py-20">
      <p className="label mb-4">
        <span className="text-acid">●</span> {code}
      </p>
      <p className="h3 mx-auto max-w-md">{title}</p>
      {children && <div className="mx-auto mt-3 max-w-md text-sm text-fg-2">{children}</div>}
    </div>
  );
}
