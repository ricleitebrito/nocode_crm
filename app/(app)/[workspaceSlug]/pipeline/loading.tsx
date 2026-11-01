import { PageHeaderSkeleton } from "@/components/shared/skeletons"
import { Skeleton } from "@/components/ui/skeleton"
import { pipelineStages } from "@/lib/config/pipeline"

export default function PipelineLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Carregando pipeline">
      <PageHeaderSkeleton />
      <div className="-mx-4 overflow-x-hidden px-4 md:-mx-6 md:px-6">
        <div className="flex gap-3">
          {pipelineStages.map((stage, column) => (
            <div key={stage.key} className="w-[300px] shrink-0 space-y-3 rounded-lg bg-muted p-3">
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-20" />
              </div>
              {Array.from({ length: 3 - (column % 3) }, (_, i) => (
                <div key={i} className="space-y-2 rounded-lg border bg-card p-3 shadow-sm">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-3 w-1/2" />
                  <div className="flex justify-between pt-1">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="size-6 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
