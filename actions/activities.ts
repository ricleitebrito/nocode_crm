"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { getLeadById } from "@/lib/data/leads"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"
import { mockActivities } from "@/lib/mocks/activities"
import { simulateLatency } from "@/lib/mocks/latency"
import { fromDateTimeLocalValue } from "@/lib/utils"
import { activityFormSchema } from "@/lib/validations/activity"
import { toFieldErrors } from "@/lib/validations/utils"
import type { ActionResult } from "@/types/actions"
import type { Activity } from "@/types/domain"

/*
 * Fase 1: grava nos mocks em memória. Na Fase 2 (M12) o corpo passa a usar o
 * Supabase (RLS garante o isolamento); as assinaturas permanecem.
 */

const idSchema = z.string().trim().min(1).max(200)
const LEAD_NOT_FOUND = "Lead não encontrado. Ele pode ter sido excluído."
const ACTIVITY_NOT_FOUND = "Atividade não encontrada. Ela pode ter sido excluída."

function revalidateLead(slug: string, leadId: string) {
  revalidatePath(`/${slug}/leads/${leadId}`)
}

export async function createActivity(
  workspaceSlug: string,
  leadId: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const slug = idSchema.safeParse(workspaceSlug)
  const lead = idSchema.safeParse(leadId)
  if (!slug.success) return { ok: false, error: "Workspace inválido." }
  if (!lead.success) return { ok: false, error: LEAD_NOT_FOUND }

  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, slug.data)
  if (!workspace) return { ok: false, error: "Você não tem acesso a este workspace." }
  if (!(await getLeadById(workspace.id, lead.data))) return { ok: false, error: LEAD_NOT_FOUND }

  const parsed = activityFormSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      error: "Revise os campos destacados.",
      fieldErrors: toFieldErrors(parsed.error),
    }
  }

  await simulateLatency()
  const activity: Activity = {
    id: `act-${crypto.randomUUID()}`,
    workspace_id: workspace.id,
    lead_id: lead.data,
    author_id: user.id,
    type: parsed.data.type,
    description: parsed.data.description,
    occurred_at: fromDateTimeLocalValue(parsed.data.occurredAt).toISOString(),
    created_at: new Date().toISOString(),
  }
  mockActivities.push(activity)

  revalidateLead(workspace.slug, lead.data)
  return { ok: true, data: { id: activity.id } }
}

/** Exclui uma atividade. Permitido ao autor ou a um admin do workspace. */
export async function deleteActivity(
  workspaceSlug: string,
  activityId: string,
): Promise<ActionResult> {
  const slug = idSchema.safeParse(workspaceSlug)
  const id = idSchema.safeParse(activityId)
  if (!slug.success) return { ok: false, error: "Workspace inválido." }
  if (!id.success) return { ok: false, error: ACTIVITY_NOT_FOUND }

  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, slug.data)
  if (!workspace) return { ok: false, error: "Você não tem acesso a este workspace." }

  await simulateLatency()
  const index = mockActivities.findIndex(
    (a) => a.id === id.data && a.workspace_id === workspace.id,
  )
  if (index === -1) return { ok: false, error: ACTIVITY_NOT_FOUND }

  const activity = mockActivities[index]
  if (activity.author_id !== user.id && workspace.role !== "admin") {
    return { ok: false, error: "Apenas o autor ou um admin pode excluir esta atividade." }
  }

  mockActivities.splice(index, 1)

  revalidateLead(workspace.slug, activity.lead_id)
  return { ok: true, data: undefined }
}
