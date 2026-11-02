import type { SubscriptionStatus } from "@/types/domain"

export const subscriptionStatusLabels: Record<SubscriptionStatus, string> = {
  active: "Ativa",
  trialing: "Em teste",
  past_due: "Pagamento pendente",
  canceled: "Cancelada",
  incomplete: "Incompleta",
  unpaid: "Não paga",
}
