import type { Enums } from "@/types/database"

/** Etapas do pipeline = enum `deal_stage` do banco. */
export type PipelineStageKey = Enums<"deal_stage">

export type PipelineStage = {
  key: PipelineStageKey
  label: string
  /** Cor de referência (CLAUDE.md §6). */
  color: string
  /** Classe da bolinha/faixa da etapa (cabeçalho da coluna e badge). */
  dotClassName: string
  /** Etapa final (ganho ou perdido). */
  isClosed: boolean
}

export const pipelineStages: readonly PipelineStage[] = [
  {
    key: "new_lead",
    label: "Novo Lead",
    color: "#64748B",
    dotClassName: "bg-slate-500",
    isClosed: false,
  },
  {
    key: "contacted",
    label: "Contato Realizado",
    color: "#0EA5E9",
    dotClassName: "bg-sky-500",
    isClosed: false,
  },
  {
    key: "proposal_sent",
    label: "Proposta Enviada",
    color: "#6366F1",
    dotClassName: "bg-indigo-500",
    isClosed: false,
  },
  {
    key: "negotiation",
    label: "Negociação",
    color: "#F59E0B",
    dotClassName: "bg-amber-500",
    isClosed: false,
  },
  {
    key: "won",
    label: "Fechado Ganho",
    color: "#16A34A",
    dotClassName: "bg-green-600",
    isClosed: true,
  },
  {
    key: "lost",
    label: "Fechado Perdido",
    color: "#DC2626",
    dotClassName: "bg-red-600",
    isClosed: true,
  },
]

export function getPipelineStage(key: PipelineStageKey): PipelineStage {
  const stage = pipelineStages.find((s) => s.key === key)
  if (!stage) throw new Error(`Etapa de pipeline desconhecida: ${key}`)
  return stage
}

/** Prazos que vencem em até N dias contam como "próximos" (destaque `--warning`). */
export const DUE_SOON_DAYS = 3

/** Janela da lista "Meus negócios com prazo próximo" do dashboard (além dos atrasados). */
export const UPCOMING_DEALS_DAYS = 7

/** Dias de `todayKey` até `dueDate` (ambos `yyyy-MM-dd`); negativo = atrasado. */
export function daysUntil(dueDate: string, todayKey: string): number {
  return Math.round(
    (Date.parse(`${dueDate}T00:00:00Z`) - Date.parse(`${todayKey}T00:00:00Z`)) / 86_400_000,
  )
}

export type DealDueStatus = "overdue" | "today" | "soon" | "later" | "none"

/**
 * Situação do prazo de um negócio em relação a `todayKey` (`yyyy-MM-dd` em São Paulo).
 * Negócios fechados (ganho/perdido) não têm prazo pendente.
 */
export function getDealDueStatus(
  dueDate: string | null,
  stage: PipelineStageKey,
  todayKey: string,
): DealDueStatus {
  if (!dueDate || getPipelineStage(stage).isClosed) return "none"
  const days = daysUntil(dueDate, todayKey)
  if (days < 0) return "overdue"
  if (days === 0) return "today"
  return days <= DUE_SOON_DAYS ? "soon" : "later"
}
