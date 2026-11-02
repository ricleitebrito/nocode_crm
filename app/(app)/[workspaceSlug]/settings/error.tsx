"use client"

import { ErrorState } from "@/components/shared/error-state"

export default function SettingsError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <ErrorState
      title="Não foi possível carregar as configurações"
      description="Tente novamente em instantes. Se o problema continuar, recarregue a página."
      onRetry={reset}
    />
  )
}
