"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { isWithinLimit, plans } from "@/lib/config/plans"
import { countLeads } from "@/lib/data/leads"
import { getWorkspaceMembers } from "@/lib/data/members"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"
import { mockActivities } from "@/lib/mocks/activities"
import { mockDeals } from "@/lib/mocks/deals"
import { simulateLatency } from "@/lib/mocks/latency"
import { mockLeads } from "@/lib/mocks/leads"
import { leadFormSchema, type LeadFormValues } from "@/lib/validations/lead"
import { toFieldErrors } from "@/lib/validations/utils"
import type { ActionResult } from "@/types/actions"
import type { Lead, WorkspaceWithRole } from "@/types/domain"

/*
 * Fase 1: grava nos mocks em memória. Na Fase 2 (M12) o corpo passa a usar o
 * Supabase (RLS garante o isolamento); as assinaturas permanecem.
 */

const idSchema = z.string().trim().min(1).max(100)
const NOT_FOUND = "Lead não encontrado. Ele pode ter sido excluído."

type WorkspaceContext = { workspace: WorkspaceWithRole } | { error: string }

/** Resolve o workspace pelo slug e garante que o usuário atual é membro. */
async function requireWorkspace(workspaceSlug: unknown): Promise<WorkspaceContext> {
  const slug = idSchema.safeParse(workspaceSlug)
  if (!slug.success) return { error: "Workspace inválido." }
  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, slug.data)
  if (!workspace) return { error: "Você não tem acesso a este workspace." }
  return { workspace }
}

/** Valida o formulário e confere se o responsável é membro do workspace. */
async function parseLeadInput(
  workspaceId: string,
  input: unknown,
): Promise<{ ok: true; data: LeadFormValues } | Extract<ActionResult, { ok: false }>> {
  const parsed = leadFormSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      error: "Revise os campos destacados.",
      fieldErrors: toFieldErrors(parsed.error),
    }
  }
  if (parsed.data.ownerId) {
    const members = await getWorkspaceMembers(workspaceId)
    if (!members.some((m) => m.id === parsed.data.ownerId)) {
      return {
        ok: false,
        error: "Revise os campos destacados.",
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
  } satisfies Partial<Lead>
}

function revalidateLeads(slug: string, leadId?: string) {
  revalidatePath(`/${slug}/leads`)
  revalidatePath(`/${slug}/pipeline`)
  revalidatePath(`/${slug}/dashboard`)
  if (leadId) revalidatePath(`/${slug}/leads/${leadId}`)
}

export async function createLead(
  workspaceSlug: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const ctx = await requireWorkspace(workspaceSlug)
  if ("error" in ctx) return { ok: false, error: ctx.error }
  const { workspace } = ctx

  const parsed = await parseLeadInput(workspace.id, input)
  if (!parsed.ok) return parsed

  const limit = plans[workspace.plan].limits.leads
  if (!isWithinLimit(limit, await countLeads(workspace.id))) {
    return {
      ok: false,
      error: `O plano ${plans[workspace.plan].name} permite até ${limit} leads. Faça upgrade para cadastrar mais.`,
    }
  }

  await simulateLatency()
  const now = new Date().toISOString()
  const lead: Lead = {
    id: `lead-${crypto.randomUUID()}`,
    workspace_id: workspace.id,
    ...toLeadFields(parsed.data),
    created_at: now,
    updated_at: now,
  }
  mockLeads.push(lead)

  revalidateLeads(workspace.slug)
  return { ok: true, data: { id: lead.id } }
}

export async function updateLead(
  workspaceSlug: string,
  leadId: string,
  input: unknown,
): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug)
  if ("error" in ctx) return { ok: false, error: ctx.error }
  const { workspace } = ctx

  const id = idSchema.safeParse(leadId)
  if (!id.success) return { ok: false, error: NOT_FOUND }

  const parsed = await parseLeadInput(workspace.id, input)
  if (!parsed.ok) return parsed

  await simulateLatency()
  const lead = mockLeads.find((l) => l.id === id.data && l.workspace_id === workspace.id)
  if (!lead) return { ok: false, error: NOT_FOUND }

  Object.assign(lead, toLeadFields(parsed.data), { updated_at: new Date().toISOString() })

  revalidateLeads(workspace.slug, lead.id)
  return { ok: true, data: undefined }
}

export async function deleteLead(workspaceSlug: string, leadId: string): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug)
  if ("error" in ctx) return { ok: false, error: ctx.error }
  const { workspace } = ctx

  const id = idSchema.safeParse(leadId)
  if (!id.success) return { ok: false, error: NOT_FOUND }

  await simulateLatency()
  const index = mockLeads.findIndex((l) => l.id === id.data && l.workspace_id === workspace.id)
  if (index === -1) return { ok: false, error: NOT_FOUND }

  mockLeads.splice(index, 1)
  // Na Fase 2 isto vira `on delete cascade` na FK `activities.lead_id`.
  for (let i = mockActivities.length - 1; i >= 0; i--) {
    if (mockActivities[i].lead_id === id.data) mockActivities.splice(i, 1)
  }
  for (let i = mockDeals.length - 1; i >= 0; i--) {
    if (mockDeals[i].lead_id === id.data) mockDeals.splice(i, 1)
  }

  revalidateLeads(workspace.slug, id.data)
  return { ok: true, data: undefined }
}
