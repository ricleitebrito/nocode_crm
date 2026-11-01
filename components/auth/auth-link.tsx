import Link from "next/link"

import { cn } from "@/lib/utils"

/** Link textual das telas de autenticação (ex.: "Criar conta"). */
export function AuthLink({ className, ...props }: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        className,
      )}
      {...props}
    />
  )
}
