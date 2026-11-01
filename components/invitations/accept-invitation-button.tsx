"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { acceptInvitation } from "@/actions/invitations"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { NETWORK_ERROR_MESSAGE } from "@/lib/forms"

export function AcceptInvitationButton({ token }: { token: string }) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isNavigating, startTransition] = useTransition()

  async function handleAccept() {
    setIsSubmitting(true)
    try {
      const result = await acceptInvitation(token)
      if (!result.ok) {
        toast.error(result.error)
        router.refresh()
        return
      }
      toast.success("Convite aceito! Bem-vindo ao time.")
      startTransition(() => router.push(`/${result.data.slug}/dashboard`))
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    } finally {
      setIsSubmitting(false)
    }
  }

  const pending = isSubmitting || isNavigating

  return (
    <Button className="w-full" onClick={handleAccept} disabled={pending} aria-busy={pending}>
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {pending ? "Entrando no workspace…" : "Aceitar convite"}
    </Button>
  )
}
