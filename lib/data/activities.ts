import "server-only"

import { isUuid } from "@/lib/supabase/errors"
import { createClient } from "@/lib/supabase/server"
import type { ActivityWithAuthor } from "@/types/domain"

const ACTIVITY_WITH_AUTHOR =
  "id, workspace_id, lead_id, author_id, type, description, occurred_at, created_at, author:profiles(id, full_name, avatar_url)"

/** Atividades do lead (apenas do workspace informado), mais recentes primeiro. */
export async function getActivitiesByLead(
  workspaceId: string,
  leadId: string,
): Promise<ActivityWithAuthor[]> {
  if (!isUuid(leadId)) return []
  // O perfil do autor só é visível enquanto ele divide algum workspace com o usuário
  // (RLS de profiles); fora disso `author` vem `null` e a timeline mostra "autor removido".
  const { data, error } = await createClient()
    .from("activities")
    .select(ACTIVITY_WITH_AUTHOR)
    .eq("workspace_id", workspaceId)
    .eq("lead_id", leadId)
    .order("occurred_at", { ascending: false })
    .order("created_at", { ascending: false })
  if (error) throw new Error("Não foi possível carregar as atividades.", { cause: error })
  return data
}

/** Atividade pelo id, apenas se pertencer ao workspace. */
export async function getActivityById(
  workspaceId: string,
  activityId: string,
): Promise<Pick<ActivityWithAuthor, "id" | "lead_id" | "author_id"> | null> {
  if (!isUuid(activityId)) return null
  const { data, error } = await createClient()
    .from("activities")
    .select("id, lead_id, author_id")
    .eq("workspace_id", workspaceId)
    .eq("id", activityId)
    .maybeSingle()
  if (error) throw new Error("Não foi possível carregar a atividade.", { cause: error })
  return data
}
