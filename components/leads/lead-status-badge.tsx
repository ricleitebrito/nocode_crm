import { getLeadStatus } from "@/lib/config/lead-status"
import { cn } from "@/lib/utils"
import type { LeadStatus } from "@/types/domain"

export function LeadStatusBadge({ status, className }: { status: LeadStatus; className?: string }) {
  const config = getLeadStatus(status)
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", config.dotClassName)} aria-hidden />
      {config.label}
    </span>
  )
}
