"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/articles", label: "Articles" },
  { href: "/admin/skills", label: "Skills" },
  { href: "/admin/timeline", label: "Experience & Education" },
  { href: "/admin/lab", label: "Lab" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/feedback", label: "Guestbook" },
  { href: "/admin/settings", label: "Settings & Resume" },
];

export function AdminNav({ newMessages }: { newMessages: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {NAV.map((n) => {
        const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-10 shrink-0 items-center justify-between gap-3 border-l-2 px-3 text-sm transition-colors",
              active ? "border-acid bg-ink-850 text-fg" : "border-transparent text-fg-2 hover:text-fg",
            )}
          >
            {n.label}
            {n.href === "/admin/messages" && newMessages > 0 && (
              <span className="mono bg-acid px-1.5 text-[0.625rem] text-acid-ink">{newMessages}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
