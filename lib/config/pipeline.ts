export type PipelineStageKey =
  "new_lead" | "contacted" | "proposal_sent" | "negotiation" | "won" | "lost"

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
