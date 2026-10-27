import { Zap } from "lucide-react"

import { siteConfig } from "@/lib/config/site"
import { cn } from "@/lib/utils"

export function Logo({ className, showName = true }: { className?: string; showName?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2 font-semibold", className)}>
      <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Zap className="size-4" aria-hidden />
      </span>
      {showName ? (
        <span>{siteConfig.name}</span>
      ) : (
        <span className="sr-only">{siteConfig.name}</span>
      )}
    </span>
  )
}
