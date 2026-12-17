"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Jam lokal WIB — dirender setelah mount untuk menghindari hydration mismatch. */
export function LocalTime({ className }: { className?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className={cn("mono inline-flex items-center gap-2 tabular-nums", className)} aria-label="Waktu lokal (WIB)">
      <span className="text-fg-3">WIB</span>
      <span className="text-fg-2">{time ?? "--:--"}</span>
    </span>
  );
}
