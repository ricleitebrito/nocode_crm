import { Skeleton } from "@/components/ui/skeleton"

export default function BillingLoading() {
  return (
    <div className="max-w-4xl space-y-6" aria-busy="true" aria-label="Carregando plano e uso">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border p-6 shadow-sm">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-9 w-40" />
        </div>
        <div className="space-y-5 rounded-xl border p-6 shadow-sm">
          <Skeleton className="h-5 w-40" />
          {[0, 1].map((i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="space-y-3 rounded-xl border p-6 shadow-sm">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-7 w-28" />
            {[0, 1, 2, 3].map((j) => (
              <Skeleton key={j} className="h-4 w-48" />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
