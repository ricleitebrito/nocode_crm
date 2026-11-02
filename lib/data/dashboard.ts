import "server-only"

import { pipelineStages, UPCOMING_DEALS_DAYS, type PipelineStageKey } from "@/lib/config/pipeline"
import { DEAL_WITH_RELATIONS, toDealWithRelations, type DealRow } from "@/lib/data/deals"
import { createClient } from "@/lib/supabase/server"
import type { DealWithRelations } from "@/types/domain"

/*
 * Agregações no Postgres (`get_dashboard_metrics`, `get_deal_funnel`), com
 * SECURITY INVOKER: o RLS de leads/deals restringe ao workspace do usuário.
 */

export type DashboardMetrics = {
  totalLeads: number
  /** Negócios fora de "Fechado Ganho"/"Fechado Perdido". */
  openDeals: number
  /** Soma dos valores dos negócios abertos, em centavos. */
  pipelineValueCents: number
  wonDeals: number
  lostDeals: number
  /** Ganhos ÷ fechados (0–1); `null` quando nenhum negócio foi fechado ainda. */
  conversionRate: number | null
}

export type FunnelStage = {
  stage: PipelineStageKey
  label: string
  color: string
  count: number
  valueCents: number
}

const CLOSED_STAGES = pipelineStages.filter((s) => s.isClosed).map((s) => s.key)

export async function getDashboardMetrics(workspaceId: string): Promise<DashboardMetrics> {
  const { data, error } = await createClient()
    .rpc("get_dashboard_metrics", { p_workspace_id: workspaceId })
    .single()
  if (error) throw new Error("Não foi possível carregar as métricas.", { cause: error })

  return {
    totalLeads: data.total_leads,
    openDeals: data.open_deals,
    pipelineValueCents: data.pipeline_value_cents,
    wonDeals: data.won_deals,
    lostDeals: data.lost_deals,
    // `numeric` nulo (nenhum negócio fechado); o tipo gerado não expressa o null.
    conversionRate: (data.conversion_rate as number | null) ?? null,
  }
}

/** Quantidade e valor de negócios por etapa, na ordem do pipeline (todas as etapas). */
export async function getFunnelData(workspaceId: string): Promise<FunnelStage[]> {
  const { data, error } = await createClient().rpc("get_deal_funnel", {
    p_workspace_id: workspaceId,
  })
  if (error) throw new Error("Não foi possível carregar o funil.", { cause: error })

  const byStage = new Map(data.map((row) => [row.stage, row]))
  return pipelineStages.map((stage) => ({
    stage: stage.key,
    label: stage.label,
    color: stage.color,
    count: byStage.get(stage.key)?.deal_count ?? 0,
    valueCents: byStage.get(stage.key)?.value_cents ?? 0,
  }))
}

/** `yyyy-MM-dd` somado de `days` dias. */
function addDays(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/**
 * Negócios abertos do usuário com prazo até `UPCOMING_DEALS_DAYS` dias a partir de
 * `todayKey` (`yyyy-MM-dd` em São Paulo), incluindo atrasados; prazo mais antigo primeiro.
 */
export async function getUpcomingDeals(
  workspaceId: string,
  userId: string,
  todayKey: string,
): Promise<DealWithRelations[]> {
  const { data, error } = await createClient()
    .from("deals")
    .select(DEAL_WITH_RELATIONS)
    .eq("workspace_id", workspaceId)
    .eq("owner_id", userId)
    .not("stage", "in", `(${CLOSED_STAGES.join(",")})`)
    .not("due_date", "is", null)
    .lte("due_date", addDays(todayKey, UPCOMING_DEALS_DAYS))
    .order("due_date", { ascending: true })
    .order("value_cents", { ascending: false })
    .returns<DealRow[]>()
  if (error) throw new Error("Não foi possível carregar os prazos.", { cause: error })

  return data.map(toDealWithRelations)
}
