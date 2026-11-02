import "server-only"

import { isUuid } from "@/lib/supabase/errors"
import { createClient } from "@/lib/supabase/server"
import { LEADS_PAGE_SIZE, NO_OWNER_FILTER, type LeadFilters } from "@/lib/validations/lead"
import type { LeadSummary, LeadWithOwner, Profile } from "@/types/domain"

export type LeadsPage = {
  items: LeadWithOwner[]
  /** Total de leads que atendem aos filtros. */
  total: number
  page: number
  pageCount: number
  pageSize: number
}

/*
 * O responsável vem pela FK composta (workspace_id, owner_id) → workspace_members,
 * e dali para profiles. RLS de `leads` garante que só membros leem.
 */
const LEAD_COLUMNS =
  "id, workspace_id, name, email, phone, company, job_title, status, owner_id, created_at, updated_at"
const LEAD_WITH_OWNER = `${LEAD_COLUMNS}, owner:workspace_members!leads_workspace_id_owner_id_fkey(profile:profiles(id, full_name, avatar_url))`

type LeadRow = Omit<LeadWithOwner, "owner"> & {
  owner: { profile: Profile | null } | null
}

function toLeadWithOwner({ owner, ...lead }: LeadRow): LeadWithOwner {
  return { ...lead, owner: owner?.profile ?? null }
}

/** Mesma normalização da coluna `search_text` (`private.normalize_search`): sem acento, minúscula. */
function normalize(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
}

/** Escapa curingas do LIKE para buscar o texto literal. */
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`)
}

/** Início do dia civil em São Paulo (sem horário de verão desde 2019). */
function startOfDaySaoPaulo(dateKey: string): string {
  return `${dateKey}T00:00:00-03:00`
}

function nextDayKey(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString().slice(0, 10)
}

const EMPTY_PAGE = (page = 1): LeadsPage => ({
  items: [],
  total: 0,
  page,
  pageCount: 1,
  pageSize: LEADS_PAGE_SIZE,
})

/** Leads do workspace com busca, filtros e paginação no servidor, mais recentes primeiro. */
export async function getLeads(workspaceId: string, filters: LeadFilters = {}): Promise<LeadsPage> {
  // Id de responsável inválido nunca casa com nada (e quebraria o cast para uuid).
  if (filters.owner && filters.owner !== NO_OWNER_FILTER && !isUuid(filters.owner)) {
    return EMPTY_PAGE()
  }

  const supabase = createClient()
  const pageSize = LEADS_PAGE_SIZE

  const fetchPage = (page: number) => {
    let query = supabase
      .from("leads")
      .select(LEAD_WITH_OWNER, { count: "exact" })
      .eq("workspace_id", workspaceId)

    if (filters.status) query = query.eq("status", filters.status)
    if (filters.owner) {
      query =
        filters.owner === NO_OWNER_FILTER
          ? query.is("owner_id", null)
          : query.eq("owner_id", filters.owner)
    }
    if (filters.from) query = query.gte("created_at", startOfDaySaoPaulo(filters.from))
    if (filters.to) query = query.lt("created_at", startOfDaySaoPaulo(nextDayKey(filters.to)))
    if (filters.q) query = query.ilike("search_text", `%${escapeLike(normalize(filters.q))}%`)

    return query
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .range((page - 1) * pageSize, page * pageSize - 1)
      .returns<LeadRow[]>()
  }

  const requested = filters.page ?? 1
  let { data, count, error } = await fetchPage(requested)
  // PGRST103 = página além do fim: o total ainda não é conhecido, refaz pela 1ª página.
  if (error?.code === "PGRST103") ({ data, count, error } = await fetchPage(1))
  if (error) throw new Error("Não foi possível carregar os leads.", { cause: error })

  const total = count ?? 0
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(requested, pageCount)

  // Página pedida passou do fim (ex.: filtro reduziu o total): mostra a última.
  if (page !== requested) {
    const last = await fetchPage(page)
    if (last.error) throw new Error("Não foi possível carregar os leads.", { cause: last.error })
    data = last.data
  }

  return { items: (data ?? []).map(toLeadWithOwner), total, page, pageCount, pageSize }
}

/** Quantidade de leads do workspace (para estado vazio e limite do plano). */
export async function countLeads(workspaceId: string): Promise<number> {
  const { count, error } = await createClient()
    .from("leads")
    .select("id", { count: "exact", head: true })
    .eq("workspace_id", workspaceId)
  if (error) throw new Error("Não foi possível contar os leads.", { cause: error })
  return count ?? 0
}

/** Todos os leads do workspace em forma resumida, por nome (para o select do negócio). */
export async function getLeadOptions(workspaceId: string): Promise<LeadSummary[]> {
  const { data, error } = await createClient()
    .from("leads")
    .select("id, name, company")
    .eq("workspace_id", workspaceId)
  if (error) throw new Error("Não foi possível carregar os leads.", { cause: error })
  return data.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
}

/** Resumo (id, nome, empresa) dos leads informados, por id. */
export async function getLeadSummaries(
  workspaceId: string,
  leadIds: string[],
): Promise<Map<string, LeadSummary>> {
  const ids = Array.from(new Set(leadIds)).filter(isUuid)
  if (ids.length === 0) return new Map()
  const { data, error } = await createClient()
    .from("leads")
    .select("id, name, company")
    .eq("workspace_id", workspaceId)
    .in("id", ids)
  if (error) throw new Error("Não foi possível carregar os leads.", { cause: error })
  return new Map(data.map((lead) => [lead.id, lead]))
}

/** Lead pelo id, apenas se pertencer ao workspace; caso contrário `null`. */
export async function getLeadById(
  workspaceId: string,
  leadId: string,
): Promise<LeadWithOwner | null> {
  if (!isUuid(leadId)) return null
  const { data, error } = await createClient()
    .from("leads")
    .select(LEAD_WITH_OWNER)
    .eq("workspace_id", workspaceId)
    .eq("id", leadId)
    .returns<LeadRow[]>()
    .maybeSingle()
  if (error) throw new Error("Não foi possível carregar o lead.", { cause: error })
  return data ? toLeadWithOwner(data) : null
}
