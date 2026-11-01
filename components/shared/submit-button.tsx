import { Loader2 } from "lucide-react"

import { Button, type ButtonProps } from "@/components/ui/button"

type SubmitButtonProps = Omit<ButtonProps, "type"> & {
  pending?: boolean
  /** Texto exibido durante o envio (ex.: "Entrando…"). */
  pendingLabel?: string
}

export function SubmitButton({
  pending = false,
  pendingLabel,
  children,
  disabled,
  ...props
}: SubmitButtonProps) {
  return (
    <Button type="submit" disabled={pending || disabled} aria-busy={pending} {...props}>
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {pending && pendingLabel ? pendingLabel : children}
    </Button>
  )
}
