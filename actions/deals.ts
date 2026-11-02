"use server"

import type { PostgrestError } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache"

import { idSchema, requireWorkspace } from "@/lib/actions/workspace-context"
import type { PipelineStageKey } from "@/lib/config/pipeline"
import { getLeadById } from "@/lib/data/leads"
import { getWorkspaceMembers } from "@/lib/data/members"
import { isUuid, translateDbError } from "@/lib/supabase/errors"
import { createClient } from "@/lib/supabase/server"
import { parseCurrencyToCents } from "@/lib/utils"
import { dealFormSchema, moveDealSchema, type DealFormValues } from "@/lib/validations/deal"
import { toFieldErrors } from "@/lib/validations/utils"
import type { ActionResult } from "@/types/actions"
import type { TablesUpdate } from "@/types/database"

/*
 * Negócios no Supabase: `requireWorkspace` confere a associação no servidor e o RLS
 * de `deals` isola o workspace. `moveDeal` usa a função `move_deal` (uma transação
 * que move e renumera as colunas de origem e destino).
 */

const NOT_FOUND = "Negócio não encontrado. Ele pode ter sido excluído."
const INVALID_FIELDS = "Revise os campos destacados."

type SupabaseClient = ReturnType<typeof createClient>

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
  } satisfies TablesUpdate<"deals">
}

/** Próxima posição livre no fim da coluna (gaps e empates são resolvidos por `move_deal`). */
async function nextPosition(
  supabase: SupabaseClient,
  workspaceId: string,
  stage: PipelineStageKey,
): Promise<{ position: number } | { error: PostgrestError }> {
  const { data, error } = await supabase
    .from("deals")
    .select("position")
    .eq("workspace_id", workspaceId)
    .eq("stage", stage)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) return { error }
  return { position: data ? data.position + 1 : 0 }
}

function dealWriteError(error: PostgrestError, fallback: string): ActionResult<never> {
  // 23503 em lead_id: o lead foi excluído entre a validação e a gravação.
  if (error.code === "23503" && error.message.includes("lead_id")) {
    return {
      ok: false,
      error: INVALID_FIELDS,
      fieldErrors: { leadId: "Lead não encontrado neste workspace." },
    }
  }
  return { ok: false, error: translateDbError(error, fallback) }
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
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const parsed = await parseDealInput(workspace.id, input)
  if (!parsed.ok) return parsed

  const supabase = createClient()
  // Novos negócios entram no fim da coluna.
  const next = await nextPosition(supabase, workspace.id, parsed.data.stage)
  if ("error" in next) return dealWriteError(next.error, "Não foi possível criar o negócio.")

  const { data, error } = await supabase
    .from("deals")
    .insert({
      workspace_id: workspace.id,
      ...toDealFields(parsed.data),
      stage: parsed.data.stage,
      position: next.position,
    })
    .select("id")
    .single()
  if (error) return dealWriteError(error, "Não foi possível criar o negócio.")

  revalidatePipeline(workspace.slug)
  return { ok: true, data: { id: data.id } }
}

export async function updateDeal(
  workspaceSlug: string,
  dealId: string,
  input: unknown,
): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug)
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const id = idSchema.safeParse(dealId)
  if (!id.success || !isUuid(id.data)) return { ok: false, error: NOT_FOUND }

  const parsed = await parseDealInput(workspace.id, input)
  if (!parsed.ok) return parsed

  const supabase = createClient()
  const { data, error } = await supabase
    .from("deals")
    .update(toDealFields(parsed.data))
    .eq("workspace_id", workspace.id)
    .eq("id", id.data)
    .select("id, stage")
    .maybeSingle()
  if (error) return dealWriteError(error, "Não foi possível salvar o negócio.")
  if (!data) return { ok: false, error: NOT_FOUND }

  if (data.stage !== parsed.data.stage) {
    // Trocar a etapa pelo formulário leva o negócio para o fim da nova coluna.
    const { error: moveError } = await supabase.rpc("move_deal", {
      p_deal_id: data.id,
      p_stage: parsed.data.stage,
    })
    if (moveError) {
      revalidatePipeline(workspace.slug)
      return {
        ok: false,
        error: "Os dados foram salvos, mas não foi possível mudar a etapa. Tente novamente.",
      }
    }
  }

  revalidatePipeline(workspace.slug)
  return { ok: true, data: undefined }
}

/**
 * Move o negócio para `stage`, logo acima de `beforeDealId` (ou no fim da coluna),
 * renumerando as posições das colunas de origem e destino de forma atômica.
 */
export async function moveDeal(workspaceSlug: string, input: unknown): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug)
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const parsed = moveDealSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Movimento inválido." }
  const { dealId, stage, beforeDealId } = parsed.data
  if (!isUuid(dealId)) return { ok: false, error: NOT_FOUND }

  const supabase = createClient()
  // Confere o workspace (a RPC só vê o que o RLS permite, mas pode ser outro workspace do usuário).
  const { data: deal, error: findError } = await supabase
    .from("deals")
    .select("id")
    .eq("workspace_id", workspace.id)
    .eq("id", dealId)
    .maybeSingle()
  if (findError) return dealWriteError(findError, "Não foi possível mover o negócio.")
  if (!deal) return { ok: false, error: NOT_FOUND }

  const { error } = await supabase.rpc("move_deal", {
    p_deal_id: deal.id,
    p_stage: stage,
    // Vizinho inválido ou de outra coluna: a função coloca no fim da coluna.
    p_before_deal_id: beforeDealId && isUuid(beforeDealId) ? beforeDealId : undefined,
  })
  if (error) {
    if (error.code === "P0002") return { ok: false, error: NOT_FOUND }
    return dealWriteError(error, "Não foi possível mover o negócio.")
  }

  revalidatePipeline(workspace.slug)
  return { ok: true, data: undefined }
}

export async function deleteDeal(workspaceSlug: string, dealId: string): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug)
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const id = idSchema.safeParse(dealId)
  if (!id.success || !isUuid(id.data)) return { ok: false, error: NOT_FOUND }

  // O buraco deixado na coluna não afeta a ordem; o próximo `move_deal` renumera.
  const { data, error } = await createClient()
    .from("deals")
    .delete()
    .eq("workspace_id", workspace.id)
    .eq("id", id.data)
    .select("id")
    .maybeSingle()
  if (error) return dealWriteError(error, "Não foi possível excluir o negócio.")
  if (!data) return { ok: false, error: NOT_FOUND }

  revalidatePipeline(workspace.slug)
  return { ok: true, data: undefined }
}
