import type { ReactNode } from "react";

export function Field({
  id,
  label,
  hint,
  error,
  children,
  counter,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  counter?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="label text-fg-2">
          {label}
        </label>
        {counter}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-xs text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-2 text-xs text-fg-3">{hint}</p>
      ) : null}
    </div>
  );
}
