import { PROJECT_STATUS_LABEL, type ProjectStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StatusLabel({ status, className }: { status: ProjectStatus; className?: string }) {
  const label = PROJECT_STATUS_LABEL[status];
  if (!label) return null;
  return (
    <span className={cn("mono inline-flex items-center gap-1.5 text-[0.6875rem] uppercase tracking-[0.08em] text-fg-2", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          status === "live" ? "bg-acid" : status === "in-progress" ? "bg-warn" : "bg-fg-3",
        )}
      />
      {label}
    </span>
  );
}
