"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef } from "react"
import { toast } from "sonner"

/** Mostra o resultado do checkout (`?checkout=success|canceled`) e limpa a URL. */
export function CheckoutStatusToast() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const shown = useRef(false)
  const status = searchParams.get("checkout")

  useEffect(() => {
    if (!status || shown.current) return
    shown.current = true
    if (status === "success") toast.success("Plano Pro ativado! Aproveite o uso ilimitado.")
    else if (status === "canceled") toast.info("Checkout cancelado. Nenhuma cobrança foi feita.")
    router.replace(pathname, { scroll: false })
  }, [status, router, pathname])

  return null
}
