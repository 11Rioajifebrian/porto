"use client";

import { z } from "zod";
import { useActionState, useEffect, useRef, useState } from "react";
import { sendMessage } from "@/app/(site)/contact/actions";
import { contactSchema } from "@/lib/validation";
import type { ActionState } from "@/lib/types";
import { Field } from "./Field";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Values = { name: string; email: string; subject: string; message: string };
const EMPTY: Values = { name: "", email: "", subject: "", message: "" };

export function ContactForm({ whatsapp }: { whatsapp: string }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(sendMessage, null);
  const [values, setValues] = useState<Values>(EMPTY);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const startedRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [prevState, setPrevState] = useState(state);

  // Timestamp anti-spam, ditulis langsung ke DOM (bukan state). Diulang setiap kali hasil action berubah,
  // karena React me-reset field form setelah action selesai (nilai kembali ke "0").
  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, [state]);

  // Reset form setelah sukses (pola "adjust state on change", tanpa effect)
  if (state !== prevState) {
    setPrevState(state);
    if (state?.ok) {
      setValues(EMPTY);
      setTouched({});
    }
  }

  const client = contactSchema.safeParse(values);
  const clientErrors = client.success ? {} : (z.flattenError(client.error).fieldErrors as Record<string, string[]>);
  const errorFor = (k: keyof Values) =>
    (touched[k] && clientErrors[k]?.[0]) || (!state?.ok && state?.fieldErrors?.[k]?.[0]) || undefined;

  const bind = (k: keyof Values) => ({
    id: `c-${k}`,
    name: k,
    value: values[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [k]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
    "aria-invalid": errorFor(k) ? true : undefined,
    "aria-describedby": errorFor(k) ? `c-${k}-error` : undefined,
    disabled: pending,
  });

  const waHref = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(
        `Halo Rio, saya *${values.name || "…"}*.${values.subject ? `\n\n*${values.subject}*` : ""}\n\n${values.message}`,
      )}`
    : "";

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      onSubmit={(e) => {
        if (!client.success) {
          e.preventDefault();
          setTouched({ name: true, email: true, subject: true, message: true });
        }
      }}
      className="flex flex-col gap-8"
    >
      <div className="grid gap-8 md:grid-cols-2">
        <Field id="c-name" label="Nama" error={errorFor("name")}>
          <input className="field" autoComplete="name" maxLength={80} required {...bind("name")} />
        </Field>
        <Field id="c-email" label="Email" error={errorFor("email")} hint="Balasan dikirim ke alamat ini.">
          <input className="field" type="email" autoComplete="email" inputMode="email" maxLength={160} required {...bind("email")} />
        </Field>
      </div>
      <Field id="c-subject" label="Subjek (opsional)" error={errorFor("subject")}>
        <input className="field" maxLength={140} placeholder="Kolaborasi, pekerjaan, pertanyaan…" {...bind("subject")} />
      </Field>
      <Field
        id="c-message"
        label="Pesan"
        error={errorFor("message")}
        counter={<span className={cn("mono text-[0.6875rem]", values.message.length > 3800 ? "text-warn" : "text-fg-3")}>{values.message.length}/4000</span>}
      >
        <textarea className="field" rows={6} maxLength={4000} required {...bind("message")} />
      </Field>

      {/* Honeypot + timestamp anti-spam */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label htmlFor="c-company">Company</label>
        <input id="c-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="t" ref={startedRef} defaultValue="0" />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <Button type="submit" arrow="right" disabled={pending}>
          {pending ? "Mengirim…" : "Kirim pesan"}
        </Button>
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            data-track="contact:whatsapp"
            className="link-u text-sm text-fg-2 hover:text-fg"
          >
            atau kirim via WhatsApp ↗
          </a>
        )}
      </div>

      <p
        role="status"
        aria-live="polite"
        className={cn(
          "min-h-6 border-l-2 pl-3 text-sm",
          !state ? "border-transparent" : state.ok ? "border-acid text-fg" : "border-danger text-fg-2",
        )}
      >
        {state?.message}
      </p>
    </form>
  );
}
