import { CalendarCheck, CalendarClock, TriangleAlert } from "lucide-react"
import Link from "next/link"

import {
  daysUntil,
  DUE_SOON_DAYS,
  getPipelineStage,
  UPCOMING_DEALS_DAYS,
} from "@/lib/config/pipeline"
import { cn, formatCurrency, formatDateKey } from "@/lib/utils"
import type { DealWithRelations } from "@/types/domain"

type UpcomingDealsProps = {
  deals: DealWithRelations[]
  workspaceSlug: string
  todayKey: string
}

function dueText(days: number): string {
  if (days < 0) return days === -1 ? "Atrasado 1 dia" : `Atrasado ${-days} dias`
  if (days === 0) return "Vence hoje"
  if (days === 1) return "Vence amanhã"
  return `Em ${days} dias`
}

/** Lista "Meus negócios com prazo próximo": atrasados destacados, depois os próximos dias. */
export function UpcomingDeals({ deals, workspaceSlug, todayKey }: UpcomingDealsProps) {
  if (deals.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-10 text-center">
        <CalendarCheck className="size-5 text-muted-foreground" aria-hidden />
        <p className="text-sm font-medium">Nenhum prazo próximo</p>
        <p className="max-w-xs text-xs text-muted-foreground">
          Seus negócios abertos não vencem nos próximos {UPCOMING_DEALS_DAYS} dias.
        </p>
      </div>
    )
  }

  return (
    <ul className="divide-y">
      {deals.map((deal) => {
        if (!deal.due_date) return null
        const days = daysUntil(deal.due_date, todayKey)
        const overdue = days < 0
        const highlight = days <= DUE_SOON_DAYS
        const DueIcon = overdue ? TriangleAlert : CalendarClock
        const stage = getPipelineStage(deal.stage)
        const href = deal.lead
          ? `/${workspaceSlug}/leads/${deal.lead.id}`
          : `/${workspaceSlug}/pipeline`

        return (
          <li key={deal.id}>
            <Link
              href={href}
              className={cn(
                "-mx-2 flex items-start gap-3 rounded-md px-2 py-3 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                overdue && "bg-warning/10 hover:bg-warning/15",
              )}
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="truncate text-sm font-medium">{deal.title}</p>
                <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                  <span
                    className={cn("size-2 shrink-0 rounded-full", stage.dotClassName)}
                    aria-hidden
                  />
                  {stage.label}
                  {deal.lead && <> · {deal.lead.name}</>}
                </p>
              </div>
              <div className="shrink-0 space-y-1 text-right">
                <p className="text-sm font-semibold tabular-nums">
                  {formatCurrency(deal.value_cents)}
                </p>
                <p
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full text-xs tabular-nums",
                    highlight
                      ? "bg-warning/15 px-2 py-0.5 font-medium text-amber-700 dark:text-warning"
                      : "text-muted-foreground",
                  )}
                  title={formatDateKey(deal.due_date)}
                >
                  <DueIcon className="size-3.5" aria-hidden />
                  {dueText(days)}
                  <span className="sr-only">, prazo {formatDateKey(deal.due_date)}</span>
                </p>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
