import "server-only"

import { mockLeads } from "@/lib/mocks/leads"
import { mockProfiles } from "@/lib/mocks/users"
import { toDateKey } from "@/lib/utils"
import { LEADS_PAGE_SIZE, NO_OWNER_FILTER, type LeadFilters } from "@/lib/validations/lead"
import type { Lead, LeadSummary, LeadWithOwner } from "@/types/domain"

export type LeadsPage = {
  items: LeadWithOwner[]
  /** Total de leads que atendem aos filtros. */
  total: number
  page: number
  pageCount: number
  pageSize: number
}

function withOwner(lead: Lead): LeadWithOwner {
  return { ...lead, owner: mockProfiles.find((p) => p.id === lead.owner_id) ?? null }
}

/** Remove acentos e caixa para busca tolerante ("joao" encontra "João"). */
function normalize(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
}

function matchesFilters(lead: Lead, filters: LeadFilters): boolean {
  if (filters.status && lead.status !== filters.status) return false
  if (filters.owner) {
    if (
      filters.owner === NO_OWNER_FILTER ? lead.owner_id !== null : lead.owner_id !== filters.owner
    )
      return false
  }
  if (filters.from || filters.to) {
    const day = toDateKey(lead.created_at)
    if (filters.from && day < filters.from) return false
    if (filters.to && day > filters.to) return false
  }
  if (filters.q) {
    const term = normalize(filters.q)
    const haystack = [lead.name, lead.email, lead.company].filter(Boolean).map((v) => normalize(v!))
    if (!haystack.some((v) => v.includes(term))) return false
  }
  return true
}

/** Leads do workspace com busca, filtros e paginação, mais recentes primeiro. */
export async function getLeads(workspaceId: string, filters: LeadFilters = {}): Promise<LeadsPage> {
  const filtered = mockLeads
    .filter((lead) => lead.workspace_id === workspaceId && matchesFilters(lead, filters))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  const pageSize = LEADS_PAGE_SIZE
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const page = Math.min(filters.page ?? 1, pageCount)
  const items = filtered.slice((page - 1) * pageSize, page * pageSize).map(withOwner)

  return { items, total: filtered.length, page, pageCount, pageSize }
}

/** Quantidade de leads do workspace (para estado vazio e limite do plano). */
export async function countLeads(workspaceId: string): Promise<number> {
  return mockLeads.filter((lead) => lead.workspace_id === workspaceId).length
}

/** Todos os leads do workspace em forma resumida, por nome (para o select do negócio). */
export async function getLeadOptions(workspaceId: string): Promise<LeadSummary[]> {
  return mockLeads
    .filter((lead) => lead.workspace_id === workspaceId)
    .map(({ id, name, company }) => ({ id, name, company }))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
}

/** Lead pelo id, apenas se pertencer ao workspace; caso contrário `null`. */
export async function getLeadById(
  workspaceId: string,
  leadId: string,
): Promise<LeadWithOwner | null> {
  const lead = mockLeads.find((l) => l.id === leadId && l.workspace_id === workspaceId)
  return lead ? withOwner(lead) : null
}
