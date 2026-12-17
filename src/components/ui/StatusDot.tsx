import type { AvailabilityStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const COLOR: Record<AvailabilityStatus, string> = {
  open: "bg-acid",
  limited: "bg-warn",
  closed: "bg-fg-3",
};

export function StatusDot({ status, className }: { status: AvailabilityStatus; className?: string }) {
  return (
    <span className={cn("relative inline-flex size-2", className)} aria-hidden="true">
      {status === "open" && (
        <span className="absolute inset-0 animate-ping rounded-full bg-acid opacity-60 [animation-duration:2.2s]" />
      )}
      <span className={cn("relative inline-flex size-2 rounded-full", COLOR[status])} />
    </span>
  );
}

export const AVAILABILITY_FALLBACK_LABEL: Record<AvailabilityStatus, string> = {
  open: "Available for work",
  limited: "Limited availability",
  closed: "Not available",
};
