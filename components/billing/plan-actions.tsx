"use client"

import { ExternalLink, Loader2, Sparkles } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { openCustomerPortal, startCheckout } from "@/actions/billing"
import { Button } from "@/components/ui/button"
import { NETWORK_ERROR_MESSAGE } from "@/lib/forms"

type PlanActionProps = { workspaceSlug: string }

/** Segue para a URL devolvida pela action (interna na Fase 1; Stripe na Fase 2). */
function useRedirect() {
  const router = useRouter()
  const [isNavigating, startTransition] = useTransition()
  function go(url: string) {
    if (url.startsWith("/")) startTransition(() => router.push(url))
    else window.location.assign(url)
  }
  return { go, isNavigating }
}

export function UpgradeButton({ workspaceSlug }: PlanActionProps) {
  const [pending, setPending] = useState(false)
  const { go, isNavigating } = useRedirect()

  async function handleClick() {
    setPending(true)
    try {
      const result = await startCheckout(workspaceSlug)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      go(result.data.url)
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    } finally {
      setPending(false)
    }
  }

  const busy = pending || isNavigating
  return (
    <Button onClick={handleClick} disabled={busy} aria-busy={busy}>
      {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles />}
      {busy ? "Abrindo checkout…" : "Fazer upgrade"}
    </Button>
  )
}

export function ManageSubscriptionButton({ workspaceSlug }: PlanActionProps) {
  const [pending, setPending] = useState(false)
  const { go, isNavigating } = useRedirect()

  async function handleClick() {
    setPending(true)
    try {
      const result = await openCustomerPortal(workspaceSlug)
      if (!result.ok) {
        toast.info(result.error)
        return
      }
      go(result.data.url)
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    } finally {
      setPending(false)
    }
  }

  const busy = pending || isNavigating
  return (
    <Button variant="outline" onClick={handleClick} disabled={busy} aria-busy={busy}>
      {busy ? <Loader2 className="animate-spin" aria-hidden /> : <ExternalLink />}
      Gerenciar assinatura
    </Button>
  )
}
