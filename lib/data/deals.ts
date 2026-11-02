import "server-only"

import { pipelineStages } from "@/lib/config/pipeline"
import { isUuid } from "@/lib/supabase/errors"
import { fetchAll } from "@/lib/supabase/fetch-all"
import { createClient } from "@/lib/supabase/server"
import { NO_OWNER_FILTER } from "@/lib/validations/lead"
import type { Deal, DealWithRelations, LeadSummary, Profile } from "@/types/domain"

export type DealFilters = {
  /** Id do responsável ou `none` para negócios sem responsável. */
  owner?: string
}

/*
 * Lead e responsável vêm pelas FKs compostas (workspace_id, lead_id) → leads e
 * (workspace_id, owner_id) → workspace_members → profiles. RLS de `deals` isola o workspace.
 */
export const DEAL_WITH_RELATIONS =
  "id, workspace_id, lead_id, title, value_cents, stage, position, owner_id, due_date, created_at, updated_at, " +
  "lead:leads!deals_workspace_id_lead_id_fkey(id, name, company), " +
  "owner:workspace_members!deals_workspace_id_owner_id_fkey(profile:profiles(id, full_name, avatar_url))"

export type DealRow = Deal & {
  lead: LeadSummary | null
  owner: { profile: Profile | null } | null
}

/** Achata o responsável do embed (`owner.profile` → `owner`). */
export function toDealWithRelations({ owner, ...deal }: DealRow): DealWithRelations {
  return { ...deal, owner: owner?.profile ?? null }
}

const stageOrder = new Map(pipelineStages.map((stage, index) => [stage.key, index]))

/** Negócios do workspace ordenados por etapa e `position` (ordem das colunas do Kanban). */
export async function getDealsByWorkspace(
  workspaceId: string,
  filters: DealFilters = {},
): Promise<DealWithRelations[]> {
  if (filters.owner && filters.owner !== NO_OWNER_FILTER && !isUuid(filters.owner)) return []

  const supabase = createClient()
  // Página a página: um select único seria cortado em `max_rows` (1000) sem aviso.
  // Mesmo desempate da função `move_deal` (position, created_at, id).
  const fetchPage = (from: number, to: number) => {
    let query = supabase
      .from("deals")
      .select(DEAL_WITH_RELATIONS, { count: "exact" })
      .eq("workspace_id", workspaceId)
    if (filters.owner) {
      query =
        filters.owner === NO_OWNER_FILTER
          ? query.is("owner_id", null)
          : query.eq("owner_id", filters.owner)
    }
    return query
      .order("position", { ascending: true })
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, to)
      .returns<DealRow[]>()
  }

  let data: DealRow[]
  try {
    data = await fetchAll(fetchPage)
  } catch (error) {
    throw new Error("Não foi possível carregar os negócios.", { cause: error })
  }

  return data
    .map(toDealWithRelations)
    .sort((a, b) => (stageOrder.get(a.stage) ?? 0) - (stageOrder.get(b.stage) ?? 0))
}

/** Quantidade de negócios do workspace (sem filtros), para o estado vazio. */
export async function countDeals(workspaceId: string): Promise<number> {
  const { count, error } = await createClient()
    .from("deals")
    .select("id", { count: "exact", head: true })
    .eq("workspace_id", workspaceId)
  if (error) throw new Error("Não foi possível contar os negócios.", { cause: error })
  return count ?? 0
}
