import { cn } from "@/lib/utils"

type UsageMeterProps = {
  label: string
  used: number
  /** `null` = ilimitado (sem barra). */
  limit: number | null
  hint?: string
}

const integerFormatter = new Intl.NumberFormat("pt-BR")

/** Uso de um recurso do plano: "3 de 50" com barra de progresso. */
export function UsageMeter({ label, used, limit, hint }: UsageMeterProps) {
  const ratio = limit ? Math.min(used / limit, 1) : 0
  const reached = limit !== null && used >= limit
  const near = !reached && ratio >= 0.8

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-sm tabular-nums text-muted-foreground">
          <span className="font-semibold text-foreground">{integerFormatter.format(used)}</span>
          {limit === null ? " · ilimitado" : ` de ${integerFormatter.format(limit)}`}
        </p>
      </div>
      {limit !== null && (
        <div
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={limit}
          aria-valuenow={Math.min(used, limit)}
          aria-valuetext={`${used} de ${limit}`}
          className="h-2 overflow-hidden rounded-full bg-primary/15"
        >
          <div
            className={cn(
              "h-full rounded-full transition-[width]",
              reached ? "bg-destructive" : near ? "bg-warning" : "bg-primary",
            )}
            style={{ width: `${ratio * 100}%` }}
          />
        </div>
      )}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}
