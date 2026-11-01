import type { LucideIcon } from "lucide-react"

import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type AuthCardProps = {
  title: string
  description?: React.ReactNode
  /** Ícone em destaque acima do título (telas de status, como "verifique seu e-mail"). */
  icon?: LucideIcon
  iconClassName?: string
  footer?: React.ReactNode
  children?: React.ReactNode
}

export function AuthCard({
  title,
  description,
  icon: Icon,
  iconClassName,
  footer,
  children,
}: AuthCardProps) {
  return (
    <Card className="w-full shadow-sm">
      <CardHeader className={cn("space-y-2", Icon && "items-center text-center")}>
        {Icon && (
          <div
            className={cn(
              "mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary",
              iconClassName,
            )}
          >
            <Icon className="size-5" aria-hidden />
          </div>
        )}
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <CardDescription className="text-sm">{description}</CardDescription>}
      </CardHeader>
      {children && <CardContent>{children}</CardContent>}
      {footer && (
        <CardFooter className="justify-center text-center text-sm text-muted-foreground">
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}
