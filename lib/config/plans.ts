export type PlanId = "free" | "pro"

export type Plan = {
  id: PlanId
  name: string
  description: string
  /** Preço mensal em centavos (BRL). */
  priceCents: number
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
    limits: { members: 2, leads: 50 },
  },
  pro: {
    id: "pro",
    name: "Pro",
    description: "Para times que querem crescer sem limites.",
    priceCents: 4900,
    limits: { members: null, leads: null },
  },
}

/** Retorna `true` se o uso atual ainda está dentro do limite (limite `null` = ilimitado). */
export function isWithinLimit(limit: number | null, current: number): boolean {
  return limit === null || current < limit
}
