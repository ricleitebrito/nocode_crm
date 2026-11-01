import "server-only"

import {
  daysUntil,
  getPipelineStage,
  pipelineStages,
  UPCOMING_DEALS_DAYS,
  type PipelineStageKey,
} from "@/lib/config/pipeline"
import { getDealsByWorkspace } from "@/lib/data/deals"
import { countLeads } from "@/lib/data/leads"
import type { DealWithRelations } from "@/types/domain"

/*
 * Fase 1: agrega em memória a partir das leituras de leads/negócios.
 * Na Fase 2 (M14) vira agregação em SQL; as assinaturas permanecem.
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

export async function getDashboardMetrics(workspaceId: string): Promise<DashboardMetrics> {
  const [totalLeads, deals] = await Promise.all([
    countLeads(workspaceId),
    getDealsByWorkspace(workspaceId),
  ])

  const open = deals.filter((deal) => !getPipelineStage(deal.stage).isClosed)
  const wonDeals = deals.filter((deal) => deal.stage === "won").length
  const lostDeals = deals.filter((deal) => deal.stage === "lost").length
  const closed = wonDeals + lostDeals

  return {
    totalLeads,
    openDeals: open.length,
    pipelineValueCents: open.reduce((sum, deal) => sum + deal.value_cents, 0),
    wonDeals,
    lostDeals,
    conversionRate: closed > 0 ? wonDeals / closed : null,
  }
}

/** Quantidade e valor de negócios por etapa, na ordem do pipeline (todas as etapas). */
export async function getFunnelData(workspaceId: string): Promise<FunnelStage[]> {
  const deals = await getDealsByWorkspace(workspaceId)
  return pipelineStages.map((stage) => {
    const inStage = deals.filter((deal) => deal.stage === stage.key)
    return {
      stage: stage.key,
      label: stage.label,
      color: stage.color,
      count: inStage.length,
      valueCents: inStage.reduce((sum, deal) => sum + deal.value_cents, 0),
    }
  })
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
  const deals = await getDealsByWorkspace(workspaceId, { owner: userId })
  return deals
    .filter(
      (deal): deal is DealWithRelations & { due_date: string } =>
        deal.due_date !== null &&
        !getPipelineStage(deal.stage).isClosed &&
        daysUntil(deal.due_date, todayKey) <= UPCOMING_DEALS_DAYS,
    )
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || b.value_cents - a.value_cents)
}
