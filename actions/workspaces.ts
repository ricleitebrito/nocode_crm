"use server"

import { revalidatePath } from "next/cache"

import { requireWorkspace } from "@/lib/actions/workspace-context"
import { getCurrentUser } from "@/lib/data/users"
import { isWorkspaceSlugTaken } from "@/lib/data/workspaces"
import { simulateLatency } from "@/lib/mocks/latency"
import { mockWorkspaceMembers, mockWorkspaces } from "@/lib/mocks/workspaces"
import { createWorkspaceSchema, updateWorkspaceSchema } from "@/lib/validations/workspace"
import { toFieldErrors } from "@/lib/validations/utils"
import type { ActionResult } from "@/types/actions"

/** Cria um workspace no plano Free; o criador vira admin. Fase 1: grava nos mocks em memória. */
export async function createWorkspace(input: unknown): Promise<ActionResult<{ slug: string }>> {
  const parsed = createWorkspaceSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      error: "Revise os campos destacados.",
      fieldErrors: toFieldErrors(parsed.error),
    }
  }

  await simulateLatency()
  const { name, slug } = parsed.data

  if (await isWorkspaceSlugTaken(slug)) {
    return {
      ok: false,
      error: "Este endereço já está em uso.",
      fieldErrors: { slug: "Este endereço já está em uso. Escolha outro." },
    }
  }

  const user = await getCurrentUser()
  const now = new Date().toISOString()
  const id = `ws-${crypto.randomUUID()}`

  mockWorkspaces.push({
    id,
    name,
    slug,
    plan: "free",
    stripe_customer_id: null,
    stripe_subscription_id: null,
    subscription_status: null,
    created_at: now,
  })
  mockWorkspaceMembers.push({ workspace_id: id, user_id: user.id, role: "admin", created_at: now })

  return { ok: true, data: { slug } }
}

/** Atualiza nome e endereço do workspace (somente admin). Retorna o slug final. */
export async function updateWorkspace(
  workspaceSlug: string,
  input: unknown,
): Promise<ActionResult<{ slug: string }>> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const parsed = updateWorkspaceSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      error: "Revise os campos destacados.",
      fieldErrors: toFieldErrors(parsed.error),
    }
  }

  await simulateLatency()
  const { name, slug } = parsed.data
  if (slug !== workspace.slug && (await isWorkspaceSlugTaken(slug))) {
    return {
      ok: false,
      error: "Este endereço já está em uso.",
      fieldErrors: { slug: "Este endereço já está em uso. Escolha outro." },
    }
  }

  const stored = mockWorkspaces.find((w) => w.id === workspace.id)
  if (!stored) return { ok: false, error: "Workspace não encontrado." }
  stored.name = name
  stored.slug = slug

  // Sidebar, switcher e breadcrumbs de todas as telas usam o nome/slug.
  revalidatePath("/", "layout")
  return { ok: true, data: { slug } }
}
