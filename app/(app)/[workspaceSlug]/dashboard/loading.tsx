import { CardGridSkeleton, PageHeaderSkeleton } from "@/components/shared/skeletons"
import { Skeleton } from "@/components/ui/skeleton"
import { pipelineStages } from "@/lib/config/pipeline"

const barWidths = ["85%", "70%", "55%", "45%", "35%", "25%"]

export default function DashboardLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Carregando dashboard">
      <PageHeaderSkeleton />
      <CardGridSkeleton />
      <div className="grid gap-3 lg:grid-cols-5">
        <div className="space-y-4 rounded-xl border p-4 shadow-sm lg:col-span-3">
          <div className="space-y-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-9 w-40" />
          <div className="space-y-5 py-2">
            {pipelineStages.map((stage, i) => (
              <div key={stage.key} className="flex items-center gap-3">
                <Skeleton className="h-3 w-24 shrink-0" />
                <Skeleton className="h-6 rounded-l-none" style={{ width: barWidths[i] }} />
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4 rounded-xl border p-4 shadow-sm lg:col-span-2">
          <div className="space-y-2">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-4 w-48" />
          </div>
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex justify-between gap-3 py-1">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <div className="space-y-2">
                <Skeleton className="ml-auto h-4 w-20" />
                <Skeleton className="h-4 w-24 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
