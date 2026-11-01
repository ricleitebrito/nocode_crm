"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"

import { ErrorState } from "@/components/shared/error-state"

/** Erro ao carregar a timeline; "Tentar novamente" refaz a renderização no servidor. */
export function ActivitiesError() {
  const router = useRouter()
  const [, startTransition] = useTransition()

  return (
    <ErrorState
      title="Não foi possível carregar as atividades"
      description="O restante do lead continua disponível. Tente novamente em instantes."
      onRetry={() => startTransition(() => router.refresh())}
    />
  )
}
