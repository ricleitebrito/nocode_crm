import { FlaskConical } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"

type DemoNoticeProps = {
  href: string
  actionLabel: string
  children: React.ReactNode
}

/**
 * Atalho da Fase 1 para seguir o fluxo sem e-mail real (simula o clique no link).
 * Removido no M11, quando o Supabase Auth enviar os e-mails de verdade.
 */
export function DemoNotice({ href, actionLabel, children }: DemoNoticeProps) {
  return (
    <div className="space-y-3 rounded-lg border border-dashed bg-muted/60 p-4 text-sm">
      <p className="flex items-start gap-2 text-muted-foreground">
        <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>{children}</span>
      </p>
      <Button asChild variant="outline" size="sm" className="w-full">
        <Link href={href}>{actionLabel}</Link>
      </Button>
    </div>
  )
}
