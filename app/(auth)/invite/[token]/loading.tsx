import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export default function InviteLoading() {
  return (
    <Card className="w-full shadow-sm" aria-busy="true" aria-label="Carregando convite">
      <CardHeader className="items-center space-y-3">
        <Skeleton className="size-12 rounded-full" />
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </CardHeader>
      <CardContent className="space-y-4">
        <Skeleton className="h-[76px] w-full rounded-lg" />
        <Skeleton className="h-9 w-full" />
      </CardContent>
    </Card>
  )
}
