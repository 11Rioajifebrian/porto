"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/_actions/auth";
import type { ActionState } from "@/lib/types";
import { AField, StatusMessage, Submit } from "./ui";

export function LoginForm() {
  const [state, action] = useActionState<ActionState, FormData>(login, null);
  return (
    <form action={action} className="flex flex-col gap-5">
      <AField name="email" label="Email">
        <input id="email" name="email" type="email" autoComplete="username" required className="afield" />
      </AField>
      <AField name="password" label="Password">
        <input id="password" name="password" type="password" autoComplete="current-password" required className="afield" />
      </AField>
      <Submit className="justify-center">Masuk</Submit>
      <StatusMessage state={state} />
    </form>
  );
}
