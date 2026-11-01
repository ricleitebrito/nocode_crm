"use client"

import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { Plus } from "lucide-react"

import { SortableDealCard } from "@/components/pipeline/deal-card"
import { Button } from "@/components/ui/button"
import type { PipelineStage } from "@/lib/config/pipeline"
import { cn, formatCurrency } from "@/lib/utils"
import type { DealWithRelations } from "@/types/domain"

type PipelineColumnProps = {
  stage: PipelineStage
  deals: DealWithRelations[]
  todayKey: string
  onCreate: (stage: PipelineStage["key"]) => void
  onOpen: (deal: DealWithRelations) => void
  onEdit: (deal: DealWithRelations) => void
  onDelete: (deal: DealWithRelations) => void
}

export function PipelineColumn({
  stage,
  deals,
  todayKey,
  onCreate,
  onOpen,
  onEdit,
  onDelete,
}: PipelineColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.key, data: { type: "column" } })
  const total = deals.reduce((sum, deal) => sum + deal.value_cents, 0)
  const headingId = `pipeline-column-${stage.key}`

  return (
    <section
      aria-labelledby={headingId}
      className="relative flex max-h-full w-[300px] shrink-0 flex-col rounded-lg bg-muted"
    >
      <header className="space-y-1 border-b px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={cn("size-2.5 shrink-0 rounded-full", stage.dotClassName)}
              aria-hidden
            />
            <h2 id={headingId} className="truncate text-sm font-semibold">
              {stage.label}
            </h2>
            <span
              className="rounded-full bg-background px-1.5 text-xs tabular-nums text-muted-foreground"
              aria-label={`${deals.length} ${deals.length === 1 ? "negócio" : "negócios"}`}
            >
              {deals.length}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 text-muted-foreground"
            onClick={() => onCreate(stage.key)}
            aria-label={`Novo negócio em ${stage.label}`}
          >
            <Plus />
          </Button>
        </div>
        <p className="text-xs tabular-nums text-muted-foreground">
          <span className="sr-only">Total: </span>
          {formatCurrency(total)}
        </p>
      </header>

      <SortableContext
        id={stage.key}
        items={deals.map((d) => d.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          ref={setNodeRef}
          className={cn(
            "flex min-h-32 flex-1 flex-col gap-3 overflow-y-auto p-3 transition-colors",
            isOver && "bg-primary/5",
          )}
        >
          {deals.map((deal) => (
            <SortableDealCard
              key={deal.id}
              deal={deal}
              todayKey={todayKey}
              onOpen={onOpen}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
          {deals.length === 0 && (
            <div className="flex flex-1 items-center justify-center rounded-md border border-dashed py-8 text-xs text-muted-foreground">
              Arraste um negócio para cá
            </div>
          )}
        </div>
      </SortableContext>
    </section>
  )
}
