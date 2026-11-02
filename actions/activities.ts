"use server"

import { revalidatePath } from "next/cache"

import { idSchema, requireWorkspace } from "@/lib/actions/workspace-context"
import { getActivityById } from "@/lib/data/activities"
import { getLeadById } from "@/lib/data/leads"
import { translateDbError } from "@/lib/supabase/errors"
import { createClient } from "@/lib/supabase/server"
import { fromDateTimeLocalValue } from "@/lib/utils"
import { activityFormSchema } from "@/lib/validations/activity"
import { toFieldErrors } from "@/lib/validations/utils"
import type { ActionResult } from "@/types/actions"

/*
 * Atividades no Supabase. O autor é sempre o usuário logado: `author_id` não tem
 * grant de insert e usa o default `auth.uid()`; a policy de insert também exige isso.
 */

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
  const ctx = await requireWorkspace(workspaceSlug)
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const lead = idSchema.safeParse(leadId)
  if (!lead.success) return { ok: false, error: LEAD_NOT_FOUND }
  if (!(await getLeadById(workspace.id, lead.data))) return { ok: false, error: LEAD_NOT_FOUND }

  const parsed = activityFormSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      error: "Revise os campos destacados.",
      fieldErrors: toFieldErrors(parsed.error),
    }
  }

  const { data, error } = await createClient()
    .from("activities")
    .insert({
      workspace_id: workspace.id,
      lead_id: lead.data,
      type: parsed.data.type,
      description: parsed.data.description,
      occurred_at: fromDateTimeLocalValue(parsed.data.occurredAt).toISOString(),
    })
    .select("id")
    .single()
  if (error) {
    // 23503: o lead foi excluído entre a checagem e o insert.
    if (error.code === "23503") return { ok: false, error: LEAD_NOT_FOUND }
    return { ok: false, error: translateDbError(error, "Não foi possível registrar a atividade.") }
  }

  revalidateLead(workspace.slug, lead.data)
  return { ok: true, data: { id: data.id } }
}

/** Exclui uma atividade. Permitido ao autor ou a um admin do workspace (também no RLS). */
export async function deleteActivity(
  workspaceSlug: string,
  activityId: string,
): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug)
  if (!ctx.ok) return ctx
  const { workspace, user } = ctx

  const id = idSchema.safeParse(activityId)
  if (!id.success) return { ok: false, error: ACTIVITY_NOT_FOUND }

  const activity = await getActivityById(workspace.id, id.data)
  if (!activity) return { ok: false, error: ACTIVITY_NOT_FOUND }
  if (activity.author_id !== user.id && workspace.role !== "admin") {
    return { ok: false, error: "Apenas o autor ou um admin pode excluir esta atividade." }
  }

  const { data, error } = await createClient()
    .from("activities")
    .delete()
    .eq("workspace_id", workspace.id)
    .eq("id", activity.id)
    .select("id")
    .maybeSingle()
  if (error) {
    return { ok: false, error: translateDbError(error, "Não foi possível excluir a atividade.") }
  }
  if (!data) return { ok: false, error: ACTIVITY_NOT_FOUND }

  revalidateLead(workspace.slug, activity.lead_id)
  return { ok: true, data: undefined }
}
