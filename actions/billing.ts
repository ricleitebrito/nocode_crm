"use server"

import { revalidatePath } from "next/cache"

import { requireWorkspace } from "@/lib/actions/workspace-context"
import { simulateLatency } from "@/lib/mocks/latency"
import { mockWorkspaces } from "@/lib/mocks/workspaces"
import type { ActionResult } from "@/types/actions"

/*
 * Fase 1: simula o Stripe. `startCheckout` ativa o Pro direto nos mocks e devolve a
 * mesma URL de retorno que o Checkout usará; na Fase 2 (M16) devolve a URL da sessão
 * do Stripe Checkout / Customer Portal, criada apenas no servidor.
 */

export async function startCheckout(workspaceSlug: string): Promise<ActionResult<{ url: string }>> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  const { workspace } = ctx
  if (workspace.plan === "pro") return { ok: false, error: "Este workspace já está no plano Pro." }

  await simulateLatency(900)
  const stored = mockWorkspaces.find((w) => w.id === workspace.id)
  if (!stored) return { ok: false, error: "Workspace não encontrado." }
  stored.plan = "pro"
  stored.subscription_status = "active"
  stored.stripe_customer_id ??= `cus_mock_${workspace.id}`
  stored.stripe_subscription_id = `sub_mock_${workspace.id}`

  revalidatePath(`/${workspace.slug}`, "layout")
  return { ok: true, data: { url: `/${workspace.slug}/settings/billing?checkout=success` } }
}

export async function openCustomerPortal(
  workspaceSlug: string,
): Promise<ActionResult<{ url: string }>> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  if (!ctx.workspace.stripe_customer_id) {
    return { ok: false, error: "Este workspace ainda não tem uma assinatura." }
  }

  await simulateLatency()
  return {
    ok: false,
    error: "O portal de assinatura ainda não está disponível nesta versão de demonstração.",
  }
}
