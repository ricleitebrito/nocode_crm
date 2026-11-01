import type { LeadStatus } from "@/types/domain"

export type LeadStatusConfig = {
  key: LeadStatus
  label: string
  /** Classe da bolinha do badge (cor usada para significado, não decoração). */
  dotClassName: string
}

/** Status do lead (ciclo de qualificação). Ordem = ordem de exibição nos filtros. */
export const leadStatuses: readonly LeadStatusConfig[] = [
  { key: "new", label: "Novo", dotClassName: "bg-slate-500" },
  { key: "contacted", label: "Contatado", dotClassName: "bg-sky-500" },
  { key: "qualified", label: "Qualificado", dotClassName: "bg-indigo-500" },
  { key: "customer", label: "Cliente", dotClassName: "bg-green-600" },
  { key: "unqualified", label: "Desqualificado", dotClassName: "bg-red-600" },
]

export const LEAD_STATUS_KEYS = leadStatuses.map((s) => s.key) as [LeadStatus, ...LeadStatus[]]

export function getLeadStatus(key: LeadStatus): LeadStatusConfig {
  const status = leadStatuses.find((s) => s.key === key)
  if (!status) throw new Error(`Status de lead desconhecido: ${key}`)
  return status
}
