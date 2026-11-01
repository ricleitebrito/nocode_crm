"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import type { PipelineStageKey } from "@/lib/config/pipeline"
import { getLeadById } from "@/lib/data/leads"
import { getWorkspaceMembers } from "@/lib/data/members"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"
import { mockDeals } from "@/lib/mocks/deals"
import { simulateLatency } from "@/lib/mocks/latency"
import { parseCurrencyToCents } from "@/lib/utils"
import { dealFormSchema, moveDealSchema, type DealFormValues } from "@/lib/validations/deal"
import { toFieldErrors } from "@/lib/validations/utils"
import type { ActionResult } from "@/types/actions"
import type { Deal, WorkspaceWithRole } from "@/types/domain"

/*
 * Fase 1: grava nos mocks em memória. Na Fase 2 (M13) o corpo passa a usar o
 * Supabase e `moveDeal` vira uma função RPC atômica; as assinaturas permanecem.
 */

const idSchema = z.string().trim().min(1).max(200)
const NOT_FOUND = "Negócio não encontrado. Ele pode ter sido excluído."
const INVALID_FIELDS = "Revise os campos destacados."

type WorkspaceContext = { workspace: WorkspaceWithRole } | { error: string }

async function requireWorkspace(workspaceSlug: unknown): Promise<WorkspaceContext> {
  const slug = idSchema.safeParse(workspaceSlug)
  if (!slug.success) return { error: "Workspace inválido." }
  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, slug.data)
  if (!workspace) return { error: "Você não tem acesso a este workspace." }
  return { workspace }
}

/** Valida o formulário e confere se lead e responsável pertencem ao workspace. */
async function parseDealInput(
  workspaceId: string,
  input: unknown,
): Promise<{ ok: true; data: DealFormValues } | Extract<ActionResult, { ok: false }>> {
  const parsed = dealFormSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: INVALID_FIELDS, fieldErrors: toFieldErrors(parsed.error) }
  }
  if (!(await getLeadById(workspaceId, parsed.data.leadId))) {
    return {
      ok: false,
      error: INVALID_FIELDS,
      fieldErrors: { leadId: "Lead não encontrado neste workspace." },
    }
  }
  if (parsed.data.ownerId) {
    const members = await getWorkspaceMembers(workspaceId)
    if (!members.some((m) => m.id === parsed.data.ownerId)) {
      return {
        ok: false,
        error: INVALID_FIELDS,
        fieldErrors: { ownerId: "O responsável precisa ser membro do workspace." },
      }
    }
  }
  return { ok: true, data: parsed.data }
}

function toDealFields(values: DealFormValues) {
  return {
    title: values.title,
    value_cents: values.value ? (parseCurrencyToCents(values.value) ?? 0) : 0,
    lead_id: values.leadId,
    owner_id: values.ownerId,
    due_date: values.dueDate || null,
  } satisfies Partial<Deal>
}

/** Negócios de uma etapa do workspace, na ordem da coluna. */
function columnOf(workspaceId: string, stage: PipelineStageKey): Deal[] {
  return mockDeals
    .filter((d) => d.workspace_id === workspaceId && d.stage === stage)
    .sort((a, b) => a.position - b.position)
}

/** Regrava `position` 0..n-1 seguindo a ordem do array. */
function renumber(column: Deal[]) {
  column.forEach((deal, index) => {
    deal.position = index
  })
}

function revalidatePipeline(slug: string) {
  revalidatePath(`/${slug}/pipeline`)
  revalidatePath(`/${slug}/dashboard`)
}

export async function createDeal(
  workspaceSlug: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const ctx = await requireWorkspace(workspaceSlug)
  if ("error" in ctx) return { ok: false, error: ctx.error }
  const { workspace } = ctx

  const parsed = await parseDealInput(workspace.id, input)
  if (!parsed.ok) return parsed

  await simulateLatency()
  const now = new Date().toISOString()
  const deal: Deal = {
    id: `deal-${crypto.randomUUID()}`,
    workspace_id: workspace.id,
    ...toDealFields(parsed.data),
    stage: parsed.data.stage,
    // Novos negócios entram no fim da coluna.
    position: columnOf(workspace.id, parsed.data.stage).length,
    created_at: now,
    updated_at: now,
  }
  mockDeals.push(deal)

  revalidatePipeline(workspace.slug)
  return { ok: true, data: { id: deal.id } }
}

export async function updateDeal(
  workspaceSlug: string,
  dealId: string,
  input: unknown,
): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug)
  if ("error" in ctx) return { ok: false, error: ctx.error }
  const { workspace } = ctx

  const id = idSchema.safeParse(dealId)
  if (!id.success) return { ok: false, error: NOT_FOUND }

  const parsed = await parseDealInput(workspace.id, input)
  if (!parsed.ok) return parsed

  await simulateLatency()
  const deal = mockDeals.find((d) => d.id === id.data && d.workspace_id === workspace.id)
  if (!deal) return { ok: false, error: NOT_FOUND }

  Object.assign(deal, toDealFields(parsed.data), { updated_at: new Date().toISOString() })
  if (deal.stage !== parsed.data.stage) {
    // Trocar a etapa pelo formulário leva o negócio para o fim da nova coluna.
    const source = columnOf(workspace.id, deal.stage).filter((d) => d.id !== deal.id)
    renumber(source)
    deal.position = columnOf(workspace.id, parsed.data.stage).length
    deal.stage = parsed.data.stage
  }

  revalidatePipeline(workspace.slug)
  return { ok: true, data: undefined }
}

/**
 * Move o negócio para `stage`, logo acima de `beforeDealId` (ou no fim da coluna),
 * renumerando as posições das colunas de origem e destino.
 */
export async function moveDeal(workspaceSlug: string, input: unknown): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug)
  if ("error" in ctx) return { ok: false, error: ctx.error }
  const { workspace } = ctx

  const parsed = moveDealSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Movimento inválido." }
  const { dealId, stage, beforeDealId } = parsed.data

  await simulateLatency(300)
  const deal = mockDeals.find((d) => d.id === dealId && d.workspace_id === workspace.id)
  if (!deal) return { ok: false, error: NOT_FOUND }

  const source = columnOf(workspace.id, deal.stage).filter((d) => d.id !== deal.id)
  const target =
    deal.stage === stage ? source : columnOf(workspace.id, stage).filter((d) => d.id !== deal.id)

  let index = target.length
  if (beforeDealId) {
    index = target.findIndex((d) => d.id === beforeDealId)
    // O vizinho pode ter sido movido/excluído por outra pessoa: cai no fim da coluna.
    if (index === -1) index = target.length
  }
  target.splice(index, 0, deal)

  if (deal.stage !== stage) renumber(source)
  deal.stage = stage
  deal.updated_at = new Date().toISOString()
  renumber(target)

  revalidatePipeline(workspace.slug)
  return { ok: true, data: undefined }
}

export async function deleteDeal(workspaceSlug: string, dealId: string): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug)
  if ("error" in ctx) return { ok: false, error: ctx.error }
  const { workspace } = ctx

  const id = idSchema.safeParse(dealId)
  if (!id.success) return { ok: false, error: NOT_FOUND }

  await simulateLatency()
  const index = mockDeals.findIndex((d) => d.id === id.data && d.workspace_id === workspace.id)
  if (index === -1) return { ok: false, error: NOT_FOUND }

  const [deal] = mockDeals.splice(index, 1)
  renumber(columnOf(workspace.id, deal.stage))

  revalidatePipeline(workspace.slug)
  return { ok: true, data: undefined }
}
