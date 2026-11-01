import { PageHeaderSkeleton, TableSkeleton } from "@/components/shared/skeletons"
import { Skeleton } from "@/components/ui/skeleton"

export default function LeadsLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Carregando leads">
      <PageHeaderSkeleton />
      <div className="flex flex-col gap-3 lg:flex-row">
        <Skeleton className="h-9 w-full lg:w-72" />
        <Skeleton className="h-9 w-full lg:w-40" />
        <Skeleton className="h-9 w-full lg:w-48" />
      </div>
      <TableSkeleton rows={10} columns={5} />
    </div>
  )
}
