import type { ReactNode } from "react";

export function PageTitle({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
      <div>
        <h1 className="h2">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-fg-2">{description}</p>}
      </div>
      {actions}
    </header>
  );
}

export function DbUnavailable({ error }: { error: unknown }) {
  return (
    <div className="border-l-2 border-danger pl-4">
      <p className="font-medium">Database tidak dapat diakses.</p>
      <p className="mt-1 text-sm text-fg-2">{(error as Error)?.message ?? "Unknown error"}</p>
      <p className="mt-2 text-xs text-fg-3">Periksa MONGODB_URI dan akses jaringan (IP allowlist Atlas).</p>
    </div>
  );
}
