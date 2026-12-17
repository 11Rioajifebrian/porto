import { ViewTransition, type ReactNode } from "react";

/** Shared-element morph antarhalaman (aktif via experimental.viewTransition). */
export function Morph({ name, children }: { name: string; children: ReactNode }) {
  return (
    <ViewTransition name={name} share="morph">
      {children}
    </ViewTransition>
  );
}
