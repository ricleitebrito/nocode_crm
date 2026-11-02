"use client"

import { ErrorState } from "@/components/shared/error-state"

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <ErrorState
      headingLevel="h1"
      title="Não foi possível carregar o dashboard"
      description="Tente novamente em instantes. Se o problema continuar, recarregue a página."
      onRetry={reset}
    />
  )
}
