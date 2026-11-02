import { mockLeads } from "@/lib/mocks/leads"
import { sharedMock } from "@/lib/mocks/store"
import type { Activity, ActivityType, Lead } from "@/types/domain"

type Template = [type: ActivityType, description: string]

const templates: Template[] = [
  [
    "call",
    "Primeiro contato por telefone. Demonstrou interesse e pediu mais detalhes sobre os planos.",
  ],
  ["email", "Enviada apresentação comercial com casos de uso do segmento."],
  [
    "meeting",
    "Reunião de diagnóstico por vídeo: mapeamos o processo atual de vendas e os gargalos.",
  ],
  ["note", "Decisor é o sócio; orçamento definido só no início do próximo mês."],
  ["call", "Retorno sobre a proposta. Pediu condição especial para pagamento anual."],
  ["email", "Proposta revisada enviada com desconto de 10% no plano anual."],
  ["meeting", "Apresentação para o time comercial. Dúvidas sobre importação da planilha atual."],
  ["note", "Concorrente atual vence o contrato em 60 dias — retomar antes disso."],
]

const HOUR_MS = 60 * 60 * 1000
// "Agora" dos mocks, alinhado à data-base de `lib/mocks/leads.ts` (31/10/2026 12:00 em São Paulo).
const NOW = Date.UTC(2026, 9, 31, 15, 0, 0)

/** Autores possíveis por workspace (membros mockados). */
const authorsByWorkspace: Record<string, string[]> = {
  "79a948e2-6369-4d74-ae16-39c70687458c": [
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    "4159cf4f-2851-4d35-ad89-e3a899a92015",
  ],
  "b76f3ef2-d030-40bc-abe1-4def474513dc": [
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
  ],
}

/**
 * Gera de 0 a 4 atividades por lead, entre a criação do lead e "agora".
 * Cada terceiro lead fica sem atividades, para exibir o estado vazio.
 */
function activitiesFor(lead: Lead, leadIndex: number): Activity[] {
  const count = leadIndex % 3 === 0 ? 0 : 1 + (leadIndex % 4)
  const authors = authorsByWorkspace[lead.workspace_id] ?? ["6bec5fb2-eded-4140-a6bd-aae18987c671"]
  const start = new Date(lead.created_at).getTime()
  const span = Math.max(NOW - start, 2 * HOUR_MS)

  return Array.from({ length: count }, (_, i) => {
    const [type, description] = templates[(leadIndex + i * 3) % templates.length]
    const occurredAt = new Date(start + (span * (i + 1)) / (count + 1)).toISOString()
    return {
      id: `act-${lead.id}-${i + 1}`,
      workspace_id: lead.workspace_id,
      lead_id: lead.id,
      author_id: lead.owner_id ?? authors[(leadIndex + i) % authors.length],
      type,
      description,
      occurred_at: occurredAt,
      created_at: occurredAt,
    }
  })
}

export const mockActivities = sharedMock<Activity[]>("activities", () =>
  mockLeads.flatMap((lead, index) => activitiesFor(lead, index)),
)
