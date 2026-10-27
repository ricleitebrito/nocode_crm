import { Plus } from "lucide-react"
import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { pipelineStages } from "@/lib/config/pipeline"
import { cn, formatCurrency } from "@/lib/utils"

export const metadata: Metadata = { title: "Pipeline" }

export default function PipelinePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Pipeline"
        description="Acompanhe seus negócios em cada etapa da venda."
        actions={
          <Button disabled>
            <Plus />
            Novo negócio
          </Button>
        }
      />
      <div className="-mx-4 overflow-x-auto px-4 pb-2 md:-mx-6 md:px-6">
        <div className="flex gap-3">
          {pipelineStages.map((stage) => (
            <section
              key={stage.key}
              aria-label={stage.label}
              className="flex w-[300px] shrink-0 flex-col gap-3 rounded-lg bg-muted p-3"
            >
              <header className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={cn("size-2.5 rounded-full", stage.dotClassName)} aria-hidden />
                  <h2 className="text-sm font-semibold">{stage.label}</h2>
                  <span className="text-xs tabular-nums text-muted-foreground">0</span>
                </div>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {formatCurrency(0)}
                </span>
              </header>
              <div className="flex min-h-40 items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground">
                Nenhum negócio
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
