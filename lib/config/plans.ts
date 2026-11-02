import type { Enums } from "@/types/database"

/** Planos = enum `workspace_plan` do banco. */
export type PlanId = Enums<"workspace_plan">

export type Plan = {
  id: PlanId
  name: string
  description: string
  /** Preço mensal em centavos (BRL). */
  priceCents: number
  /** Destaques do plano (tela de plano e landing page). */
  features: string[]
  limits: {
    /** Máximo de colaboradores no workspace; `null` = ilimitado. */
    members: number | null
    /** Máximo de leads no workspace; `null` = ilimitado. */
    leads: number | null
  }
}

export const plans: Record<PlanId, Plan> = {
  free: {
    id: "free",
    name: "Free",
    description: "Para começar a organizar suas vendas.",
    priceCents: 0,
    features: [
      "Até 2 colaboradores",
      "Até 50 leads",
      "Pipeline Kanban e atividades",
      "Dashboard de vendas",
    ],
    limits: { members: 2, leads: 50 },
  },
  pro: {
    id: "pro",
    name: "Pro",
    description: "Para times que querem crescer sem limites.",
    priceCents: 4900,
    features: [
      "Colaboradores ilimitados",
      "Leads ilimitados",
      "Pipeline Kanban e atividades",
      "Dashboard de vendas",
    ],
    limits: { members: null, leads: null },
  },
}

/** Retorna `true` se o uso atual ainda está dentro do limite (limite `null` = ilimitado). */
export function isWithinLimit(limit: number | null, current: number): boolean {
  return limit === null || current < limit
}
