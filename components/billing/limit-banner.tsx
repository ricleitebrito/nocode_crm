import { TriangleAlert } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type LimitResource = "members" | "leads"

const copy: Record<LimitResource, { title: string; detail: (limit: number) => string }> = {
  members: {
    title: "Limite de colaboradores atingido",
    detail: (limit) => `até ${limit} colaboradores, contando convites pendentes`,
  },
  leads: {
    title: "Limite de leads atingido",
    detail: (limit) => `até ${limit} leads`,
  },
}

type LimitBannerProps = {
  resource: LimitResource
  used: number
  /** Limite do plano (`lib/config/plans.ts`); `null` = ilimitado, nada é exibido. */
  limit: number | null
  planName: string
  workspaceSlug: string
  isAdmin: boolean
  /** Oculta o botão de upgrade (ex.: na própria tela de plano). */
  hideAction?: boolean
  className?: string
}

/** Aviso de limite do plano atingido, com CTA de upgrade para admins. */
export function LimitBanner({
  resource,
  used,
  limit,
  planName,
  workspaceSlug,
  isAdmin,
  hideAction,
  className,
}: LimitBannerProps) {
  if (limit === null || used < limit) return null
  const { title, detail } = copy[resource]

  return (
    <div
      role="status"
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-warning/50 bg-warning/10 p-4 sm:flex-row sm:items-center",
        className,
      )}
    >
      <TriangleAlert className="size-5 shrink-0 text-amber-700 dark:text-warning" aria-hidden />
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">
          O plano {planName} permite {detail(limit)}.{" "}
          {isAdmin
            ? "Faça upgrade para o Pro e libere o uso ilimitado."
            : "Peça a um administrador para fazer upgrade para o Pro."}
        </p>
      </div>
      {isAdmin && !hideAction && (
        <Button asChild size="sm" className="shrink-0">
          <Link href={`/${workspaceSlug}/settings/billing`}>Fazer upgrade</Link>
        </Button>
      )}
    </div>
  )
}
