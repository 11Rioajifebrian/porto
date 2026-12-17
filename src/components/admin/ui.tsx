"use client";

import { useFormStatus } from "react-dom";
import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import type { ActionState } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AField({
  name,
  label,
  error,
  hint,
  children,
  className,
}: {
  name: string;
  label: string;
  error?: string[];
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={name} className="label text-fg-2">
        {label}
      </label>
      {children}
      {error?.[0] ? (
        <p className="text-xs text-danger" role="alert">
          {error[0]}
        </p>
      ) : hint ? (
        <p className="text-xs text-fg-3">{hint}</p>
      ) : null}
    </div>
  );
}

/**
 * Form admin tanpa auto-reset: React 19 me-reset input uncontrolled setelah form action selesai,
 * sehingga isian hilang saat validasi gagal. Submit lewat startTransition menghindari itu.
 */
export function useAdminForm(
  fn: (prev: ActionState, form: FormData) => Promise<ActionState>,
  opts: { resetOnSuccess?: boolean } = {},
) {
  const [state, action, pending] = useActionState<ActionState, FormData>(fn, null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (opts.resetOnSuccess && state?.ok) formRef.current?.reset();
  }, [state, opts.resetOnSuccess]);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };
  const err = (k: string) => (state && !state.ok ? state.fieldErrors?.[k] : undefined);
  return { state, pending, onSubmit, err, formRef };
}

export function Submit({ children, className, pending: pendingProp }: { children: ReactNode; className?: string; pending?: boolean }) {
  const status = useFormStatus();
  const pending = pendingProp ?? status.pending;
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "inline-flex min-h-10 items-center gap-2 bg-acid px-4 text-sm font-medium text-acid-ink transition-colors hover:bg-fg disabled:opacity-50",
        className,
      )}
    >
      {pending ? "Menyimpan…" : children}
    </button>
  );
}

export function StatusMessage({ state }: { state: ActionState }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={cn("text-sm", !state ? "" : state.ok ? "text-acid" : "text-danger")}
    >
      {state?.message}
    </p>
  );
}

/** Tombol untuk form aksi destruktif — meminta konfirmasi sebelum submit. */
export function ConfirmSubmit({ children, message, className }: { children: ReactNode; message: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className={cn("text-xs text-fg-3 transition-colors hover:text-danger disabled:opacity-50", className)}
    >
      {pending ? "…" : children}
    </button>
  );
}

export function Checkbox({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm text-fg-2">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 accent-[#c6f432]" />
      {label}
    </label>
  );
}
