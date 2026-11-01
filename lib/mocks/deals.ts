import { sharedMock } from "@/lib/mocks/store"
import type { PipelineStageKey } from "@/lib/config/pipeline"
import type { Deal } from "@/types/domain"

type Seed = [
  title: string,
  /** Número do lead (ex.: 2 → `lead-acme-002`). */
  leadNumber: number,
  valueReais: number,
  stage: PipelineStageKey,
  ownerId: string | null,
  /** Prazo em dias a partir de 31/10/2026 (negativo = atrasado); `null` = sem prazo. */
  dueInDays: number | null,
]

// Negócios do "Acme Vendas" (ws-1). A ordem dentro de cada etapa vira `position`.
const acmeSeeds: Seed[] = [
  ["Sistema de pedidos online", 1, 4_800, "new_lead", "user-1", 14],
  ["Licenças para a equipe de TI", 2, 18_500, "new_lead", "user-2", 21],
  ["Agenda de pacientes", 3, 7_200, "new_lead", "user-1", null],
  ["Portal da loja", 5, 3_900, "new_lead", null, 30],
  ["Gestão de matrículas", 7, 12_000, "contacted", "user-1", 3],
  ["Roteirização de entregas", 8, 26_400, "contacted", "user-3", 9],
  ["CRM para consultoria", 9, 1_490, "contacted", "user-1", -2],
  ["Estúdio — plano anual", 11, 2_388, "proposal_sent", "user-1", 1],
  ["Integração com open finance", 12, 54_000, "proposal_sent", "user-3", 6],
  ["Reservas do hotel", 13, 15_800, "proposal_sent", "user-2", -5],
  ["Expansão imobiliária", 15, 9_600, "negotiation", "user-1", 2],
  ["Distribuição — fase 2", 16, 38_000, "negotiation", "user-3", 12],
  ["Software de gráfica", 18, 6_750, "negotiation", "user-1", 0],
  ["Implantação construtora", 4, 32_000, "won", "user-3", -10],
  ["Peças — contrato anual", 10, 21_600, "won", "user-2", -20],
  ["Buffet — eventos 2027", 21, 8_400, "won", "user-2", -3],
  ["Insumos agrícolas", 6, 11_000, "lost", "user-2", -15],
  ["Óptica — rede de lojas", 23, 14_200, "lost", "user-3", -7],
]

const studioSeeds: Seed[] = [
  ["Identidade visual do café", 1, 3_500, "contacted", "user-2", 5],
  ["Site da editora", 2, 9_800, "proposal_sent", "user-1", -1],
]

const BASE_DATE = Date.UTC(2026, 9, 31, 15, 0, 0) // 31/10/2026 12:00 em São Paulo
const DAY_MS = 24 * 60 * 60 * 1000

function toDeals(workspaceId: string, leadPrefix: string, seeds: Seed[]): Deal[] {
  const positions = new Map<PipelineStageKey, number>()
  return seeds.map(([title, leadNumber, valueReais, stage, ownerId, dueInDays], index) => {
    const position = positions.get(stage) ?? 0
    positions.set(stage, position + 1)
    const createdAt = new Date(BASE_DATE - (40 - index) * DAY_MS).toISOString()
    return {
      id: `deal-${leadPrefix}-${String(index + 1).padStart(3, "0")}`,
      workspace_id: workspaceId,
      lead_id: `lead-${leadPrefix}-${String(leadNumber).padStart(3, "0")}`,
      title,
      value_cents: valueReais * 100,
      stage,
      position,
      owner_id: ownerId,
      due_date:
        dueInDays === null
          ? null
          : new Date(BASE_DATE + dueInDays * DAY_MS).toISOString().slice(0, 10),
      created_at: createdAt,
      updated_at: createdAt,
    }
  })
}

export const mockDeals = sharedMock<Deal[]>("deals", () => [
  ...toDeals("ws-1", "acme", acmeSeeds),
  ...toDeals("ws-2", "studio", studioSeeds),
])
