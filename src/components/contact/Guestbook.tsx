"use client";

import { z } from "zod";
import { useActionState, useEffect, useRef, useState } from "react";
import { sendFeedback } from "@/app/(site)/contact/actions";
import { feedbackSchema } from "@/lib/validation";
import type { ActionState, FeedbackDTO } from "@/lib/types";
import { Field } from "./Field";
import { Button } from "@/components/ui/Button";
import { cn, formatDate } from "@/lib/utils";

function displayDate(d: string) {
  // Data lama sudah berupa teks tanggal (id-ID); data baru ISO.
  return /^\d{4}-\d{2}-\d{2}T/.test(d) ? formatDate(d) : d;
}

/** Guestbook "Kritik & Saran" — fitur lama dipertahankan, kini dengan validasi & moderasi. */
export function Guestbook({ entries }: { entries: FeedbackDTO[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(sendFeedback, null);
  const [values, setValues] = useState({ name: "", message: "" });
  const startedRef = useRef<HTMLInputElement>(null);
  const [prev, setPrev] = useState(state);
  const [touched, setTouched] = useState(false);
  // Timestamp anti-spam, ditulis langsung ke DOM (bukan state). Diulang setiap kali hasil action berubah,
  // karena React me-reset field form setelah action selesai (nilai kembali ke "0").
  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, [state]);

  if (state !== prev) {
    setPrev(state);
    if (state?.ok) {
      setValues({ name: "", message: "" });
      setTouched(false);
    }
  }

  const check = feedbackSchema.safeParse(values);
  const errs = check.success ? {} : (z.flattenError(check.error).fieldErrors as Record<string, string[]>);

  return (
    <div className="grid-12 gap-y-12">
      <form
        action={action}
        noValidate
        onSubmit={(e) => {
          if (!check.success) {
            e.preventDefault();
            setTouched(true);
          }
        }}
        className="col-span-4 flex flex-col gap-7 md:col-span-8 lg:col-span-4"
      >
        <Field id="g-name" label="Nama" error={touched ? errs.name?.[0] : undefined}>
          <input
            id="g-name"
            name="name"
            className="field"
            maxLength={60}
            value={values.name}
            onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
            aria-invalid={touched && errs.name ? true : undefined}
            disabled={pending}
          />
        </Field>
        <Field id="g-message" label="Kritik & saran" error={touched ? errs.message?.[0] : undefined}>
          <textarea
            id="g-message"
            name="message"
            className="field !min-h-[110px]"
            maxLength={600}
            value={values.message}
            onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
            aria-invalid={touched && errs.message ? true : undefined}
            disabled={pending}
          />
        </Field>
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
          <input name="company" tabIndex={-1} autoComplete="off" />
        </div>
        <input type="hidden" name="t" ref={startedRef} defaultValue="0" />
        <div className="flex items-center gap-5">
          <Button type="submit" variant="outline" size="sm" disabled={pending}>
            {pending ? "Mengirim…" : "Tinggalkan pesan"}
          </Button>
          <p role="status" aria-live="polite" className={cn("text-xs", state?.ok ? "text-acid" : "text-danger")}>
            {state?.message}
          </p>
        </div>
      </form>

      <div className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-6">
        {entries.length === 0 ? (
          <p className="border-t border-line pt-6 text-sm text-fg-3">Belum ada pesan. Jadilah yang pertama.</p>
        ) : (
          <ul className="max-h-[560px] overflow-y-auto border-t border-line">
            {entries.map((f) => (
              <li key={f.id} className="grid gap-2 border-b border-line py-5 md:grid-cols-[160px_1fr] md:gap-6">
                <div>
                  <p className="text-sm font-medium">{f.name}</p>
                  <p className="mono mt-0.5 text-[0.6875rem] text-fg-3">{displayDate(f.date)}</p>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-fg-2">{f.message}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
