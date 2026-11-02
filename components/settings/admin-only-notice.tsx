import { Lock } from "lucide-react"

/** Aviso exibido a membros nas áreas que só administradores podem alterar. */
export function AdminOnlyNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
      <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  )
}
