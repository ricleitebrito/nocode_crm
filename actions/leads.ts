"use server"

import { revalidatePath } from "next/cache"

import { idSchema, requireWorkspace } from "@/lib/actions/workspace-context"
import { isWithinLimit, plans } from "@/lib/config/plans"
import { countLeads } from "@/lib/data/leads"
import { getWorkspaceMembers } from "@/lib/data/members"
import { mockDeals } from "@/lib/mocks/deals"
import { isUuid, translateDbError } from "@/lib/supabase/errors"
import { createClient } from "@/lib/supabase/server"
import { leadFormSchema, type LeadFormValues } from "@/lib/validations/lead"
import { toFieldErrors } from "@/lib/validations/utils"
import type { ActionResult } from "@/types/actions"
import type { TablesUpdate } from "@/types/database"

/*
 * Leads no Supabase: `requireWorkspace` confere a associação no servidor e o RLS
 * de `leads` garante o isolamento por workspace no banco.
 */

const NOT_FOUND = "Lead não encontrado. Ele pode ter sido excluído."
const INVALID_INPUT = "Revise os campos destacados."

/** Valida o formulário e confere se o responsável é membro do workspace. */
async function parseLeadInput(
  workspaceId: string,
  input: unknown,
): Promise<{ ok: true; data: LeadFormValues } | Extract<ActionResult, { ok: false }>> {
  const parsed = leadFormSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: INVALID_INPUT, fieldErrors: toFieldErrors(parsed.error) }
  }
  if (parsed.data.ownerId) {
    const members = await getWorkspaceMembers(workspaceId)
    if (!members.some((m) => m.id === parsed.data.ownerId)) {
      return {
        ok: false,
        error: INVALID_INPUT,
        fieldErrors: { ownerId: "O responsável precisa ser membro do workspace." },
      }
    }
  }
  return { ok: true, data: parsed.data }
}

const emptyToNull = (value: string) => (value === "" ? null : value)

function toLeadFields(values: LeadFormValues) {
  return {
    name: values.name,
    email: emptyToNull(values.email.toLowerCase()),
    phone: emptyToNull(values.phone),
    company: emptyToNull(values.company),
    job_title: emptyToNull(values.jobTitle),
    status: values.status,
    owner_id: values.ownerId,
  } satisfies TablesUpdate<"leads">
}

function revalidateLeads(slug: string, leadId?: string) {
  revalidatePath(`/${slug}/leads`)
  revalidatePath(`/${slug}/pipeline`)
  revalidatePath(`/${slug}/dashboard`)
  revalidatePath(`/${slug}/settings/billing`)
  if (leadId) revalidatePath(`/${slug}/leads/${leadId}`)
}

export async function createLead(
  workspaceSlug: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const ctx = await requireWorkspace(workspaceSlug)
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const parsed = await parseLeadInput(workspace.id, input)
  if (!parsed.ok) return parsed

  // Limite do plano checado no servidor (CLAUDE.md §5).
  const limit = plans[workspace.plan].limits.leads
  if (!isWithinLimit(limit, await countLeads(workspace.id))) {
    return {
      ok: false,
      error: `O plano ${plans[workspace.plan].name} permite até ${limit} leads. Faça upgrade para cadastrar mais.`,
    }
  }

  const { data, error } = await createClient()
    .from("leads")
    .insert({ workspace_id: workspace.id, ...toLeadFields(parsed.data) })
    .select("id")
    .single()
  if (error) {
    return { ok: false, error: translateDbError(error, "Não foi possível cadastrar o lead.") }
  }

  revalidateLeads(workspace.slug)
  return { ok: true, data: { id: data.id } }
}

export async function updateLead(
  workspaceSlug: string,
  leadId: string,
  input: unknown,
): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug)
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const id = idSchema.safeParse(leadId)
  if (!id.success || !isUuid(id.data)) return { ok: false, error: NOT_FOUND }

  const parsed = await parseLeadInput(workspace.id, input)
  if (!parsed.ok) return parsed

  const { data, error } = await createClient()
    .from("leads")
    .update(toLeadFields(parsed.data))
    .eq("workspace_id", workspace.id)
    .eq("id", id.data)
    .select("id")
    .maybeSingle()
  if (error) return { ok: false, error: translateDbError(error, "Não foi possível salvar o lead.") }
  if (!data) return { ok: false, error: NOT_FOUND }

  revalidateLeads(workspace.slug, data.id)
  return { ok: true, data: undefined }
}

export async function deleteLead(workspaceSlug: string, leadId: string): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug)
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const id = idSchema.safeParse(leadId)
  if (!id.success || !isUuid(id.data)) return { ok: false, error: NOT_FOUND }

  // Atividades (e, a partir da M13, negócios) saem junto por `on delete cascade`.
  const { data, error } = await createClient()
    .from("leads")
    .delete()
    .eq("workspace_id", workspace.id)
    .eq("id", id.data)
    .select("id")
    .maybeSingle()
  if (error)
    return { ok: false, error: translateDbError(error, "Não foi possível excluir o lead.") }
  if (!data) return { ok: false, error: NOT_FOUND }

  // Negócios ainda mockados até a M13: remove os do lead excluído.
  for (let i = mockDeals.length - 1; i >= 0; i--) {
    if (mockDeals[i].lead_id === data.id) mockDeals.splice(i, 1)
  }

  revalidateLeads(workspace.slug, data.id)
  return { ok: true, data: undefined }
}
