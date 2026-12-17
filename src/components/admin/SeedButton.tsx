"use client";

import { useActionState } from "react";
import { importSeed } from "@/app/admin/_actions/settings";
import type { ActionState } from "@/lib/types";
import { StatusMessage, Submit } from "./ui";

export function SeedButton() {
  const [state, action] = useActionState<ActionState, FormData>(importSeed, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-4">
      <Submit>Import initial content</Submit>
      <StatusMessage state={state} />
    </form>
  );
}
