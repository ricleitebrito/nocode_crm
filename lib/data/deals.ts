import "server-only"

import { pipelineStages } from "@/lib/config/pipeline"
import { mockDeals } from "@/lib/mocks/deals"
import { mockLeads } from "@/lib/mocks/leads"
import { mockProfiles } from "@/lib/mocks/users"
import { NO_OWNER_FILTER } from "@/lib/validations/lead"
import type { Deal, DealWithRelations } from "@/types/domain"

export type DealFilters = {
  /** Id do responsável ou `none` para negócios sem responsável. */
  owner?: string
}

const stageOrder = new Map(pipelineStages.map((stage, index) => [stage.key, index]))

function withRelations(deal: Deal): DealWithRelations {
  const lead = mockLeads.find((l) => l.id === deal.lead_id)
  return {
    ...deal,
    lead: lead ? { id: lead.id, name: lead.name, company: lead.company } : null,
    owner: mockProfiles.find((p) => p.id === deal.owner_id) ?? null,
  }
}

/** Negócios do workspace ordenados por etapa e `position` (ordem das colunas do Kanban). */
export async function getDealsByWorkspace(
  workspaceId: string,
  filters: DealFilters = {},
): Promise<DealWithRelations[]> {
  return mockDeals
    .filter((deal) => {
      if (deal.workspace_id !== workspaceId) return false
      if (!filters.owner) return true
      return filters.owner === NO_OWNER_FILTER
        ? deal.owner_id === null
        : deal.owner_id === filters.owner
    })
    .sort(
      (a, b) =>
        (stageOrder.get(a.stage) ?? 0) - (stageOrder.get(b.stage) ?? 0) || a.position - b.position,
    )
    .map(withRelations)
}

/** Quantidade de negócios do workspace (sem filtros), para o estado vazio. */
export async function countDeals(workspaceId: string): Promise<number> {
  return mockDeals.filter((deal) => deal.workspace_id === workspaceId).length
}
