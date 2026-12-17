"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/track";

/** Pageview first-party + pelacakan klik keluar (repo/demo) lewat atribut data-track. */
export function PageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    track("pageview", pathname);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-track]");
      if (a) track("outbound", a.dataset.track || a.href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
