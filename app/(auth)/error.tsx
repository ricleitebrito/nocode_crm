"use client"

import { ErrorState } from "@/components/shared/error-state"

export default function AuthError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <ErrorState
      description="Não foi possível carregar esta página. Tente novamente em instantes."
      onRetry={reset}
    />
  )
}
