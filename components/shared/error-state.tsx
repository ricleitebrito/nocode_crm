"use client"

import { AlertTriangle, RotateCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ErrorStateProps = {
  title?: string
  description?: string
  /** Quando informado, exibe o botão "Tentar novamente". */
  onRetry?: () => void
  className?: string
  /** Nível do título; `h1` quando o estado ocupa a página inteira (ex.: 404). */
  headingLevel?: "h1" | "h2" | "h3"
}

export function ErrorState({
  title = "Algo deu errado",
  description = "Não foi possível carregar as informações. Tente novamente em instantes.",
  onRetry,
  className,
  headingLevel: Heading = "h2",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-6 py-12 text-center",
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
        <AlertTriangle className="size-5 text-destructive" aria-hidden />
      </div>
      <div className="space-y-1">
        <Heading className="text-base font-semibold">{title}</Heading>
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-2">
          <RotateCw />
          Tentar novamente
        </Button>
      )}
    </div>
  )
}
