import { sharedMock } from "@/lib/mocks/store"
import type { PipelineStageKey } from "@/lib/config/pipeline"
import type { Deal } from "@/types/domain"

type Seed = [
  title: string,
  /** Número do lead no seed (1 = primeiro lead do workspace em `supabase/seed.sql`). */
  leadNumber: number,
  valueReais: number,
  stage: PipelineStageKey,
  ownerId: string | null,
  /** Prazo em dias a partir de 31/10/2026 (negativo = atrasado); `null` = sem prazo. */
  dueInDays: number | null,
]

/*
 * Ids dos leads do `supabase/seed.sql`, na ordem em que aparecem (leads já vêm do banco
 * desde a M12). Os negócios continuam mockados até a M13.
 */
const acmeLeadIds = [
  "ad0748d8-cb00-497a-a8d4-7467f409e84a",
  "9b8f430d-5222-4eed-aeb2-819a66987519",
  "16c6b799-380b-4d07-ab35-1f8bfb735ed3",
  "274dfd6c-6e5a-4e35-a47f-78e976e055a8",
  "5a9dcfa3-8136-4d17-a12e-8963f5fcab36",
  "3653119b-1560-43f0-a58f-8439ad4a3ddd",
  "6e9296ae-9637-4e3a-a117-d0caaaf98c58",
  "0a453665-e132-4d12-aab9-371977ae2753",
  "517d1938-7438-4675-ae39-ed740cb3f180",
  "ed0e8fd3-d18b-45ee-a617-a8e8d0bd1b59",
  "2a0067f4-87e6-4879-a6fa-6bcc5c0ca941",
  "a842cb90-7b4e-43e8-a367-763e4144d7d1",
  "a2e7daf6-fc53-47de-ad52-87be79c14ca4",
  "165ee17c-fe22-4b13-a4ec-0b7aa0253bd6",
  "8750bab9-f611-4d7c-a202-e02c385be188",
  "1ec015bb-4879-417a-a687-1103bf0b2160",
  "f04e9f47-964c-4b5e-ab83-34a7e14a854e",
  "4b321ad8-5713-4801-a95a-865aab59bf0c",
  "ad4a68f1-4a14-4294-ab38-e18c1ece58bb",
  "2d931c30-f63b-4ff0-a20e-5d674d9bcbe7",
  "77cd0a3b-6732-4036-abe7-9ce7f8d5baf1",
  "87da8969-eefd-41ce-a924-1da4088143ca",
  "50a854ea-f3a2-42fe-a4fe-424a3d5388b1",
]

const studioLeadIds = [
  "7a48b848-7fdd-4b6b-affd-b46f380bcb30",
  "0df60992-31f7-4830-a981-5d5d3df98f23",
  "2b906972-7a2e-4dcf-a3a7-40bfa4af648f",
]

// Negócios do "Acme Vendas" (ws-1). A ordem dentro de cada etapa vira `position`.
const acmeSeeds: Seed[] = [
  ["Sistema de pedidos online", 1, 4_800, "new_lead", "6bec5fb2-eded-4140-a6bd-aae18987c671", 14],
  [
    "Licenças para a equipe de TI",
    2,
    18_500,
    "new_lead",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    21,
  ],
  ["Agenda de pacientes", 3, 7_200, "new_lead", "6bec5fb2-eded-4140-a6bd-aae18987c671", null],
  ["Portal da loja", 5, 3_900, "new_lead", null, 30],
  ["Gestão de matrículas", 7, 12_000, "contacted", "6bec5fb2-eded-4140-a6bd-aae18987c671", 3],
  ["Roteirização de entregas", 8, 26_400, "contacted", "4159cf4f-2851-4d35-ad89-e3a899a92015", 9],
  ["CRM para consultoria", 9, 1_490, "contacted", "6bec5fb2-eded-4140-a6bd-aae18987c671", -2],
  ["Estúdio — plano anual", 11, 2_388, "proposal_sent", "6bec5fb2-eded-4140-a6bd-aae18987c671", 1],
  [
    "Integração com open finance",
    12,
    54_000,
    "proposal_sent",
    "4159cf4f-2851-4d35-ad89-e3a899a92015",
    6,
  ],
  ["Reservas do hotel", 13, 15_800, "proposal_sent", "d2a4d628-76eb-40f6-ae99-a2e24a4d559b", -5],
  ["Expansão imobiliária", 15, 9_600, "negotiation", "6bec5fb2-eded-4140-a6bd-aae18987c671", 2],
  ["Distribuição — fase 2", 16, 38_000, "negotiation", "4159cf4f-2851-4d35-ad89-e3a899a92015", 12],
  ["Software de gráfica", 18, 6_750, "negotiation", "6bec5fb2-eded-4140-a6bd-aae18987c671", 0],
  ["Implantação construtora", 4, 32_000, "won", "4159cf4f-2851-4d35-ad89-e3a899a92015", -10],
  ["Peças — contrato anual", 10, 21_600, "won", "d2a4d628-76eb-40f6-ae99-a2e24a4d559b", -20],
  ["Buffet — eventos 2027", 21, 8_400, "won", "d2a4d628-76eb-40f6-ae99-a2e24a4d559b", -3],
  ["Insumos agrícolas", 6, 11_000, "lost", "d2a4d628-76eb-40f6-ae99-a2e24a4d559b", -15],
  ["Óptica — rede de lojas", 23, 14_200, "lost", "4159cf4f-2851-4d35-ad89-e3a899a92015", -7],
]

const studioSeeds: Seed[] = [
  ["Identidade visual do café", 1, 3_500, "contacted", "d2a4d628-76eb-40f6-ae99-a2e24a4d559b", 5],
  ["Site da editora", 2, 9_800, "proposal_sent", "6bec5fb2-eded-4140-a6bd-aae18987c671", -1],
]

const BASE_DATE = Date.UTC(2026, 9, 31, 15, 0, 0) // 31/10/2026 12:00 em São Paulo
const DAY_MS = 24 * 60 * 60 * 1000

function toDeals(
  workspaceId: string,
  leadPrefix: string,
  leadIds: string[],
  seeds: Seed[],
): Deal[] {
  const positions = new Map<PipelineStageKey, number>()
  return seeds.map(([title, leadNumber, valueReais, stage, ownerId, dueInDays], index) => {
    const position = positions.get(stage) ?? 0
    positions.set(stage, position + 1)
    const createdAt = new Date(BASE_DATE - (40 - index) * DAY_MS).toISOString()
    return {
      id: `deal-${leadPrefix}-${String(index + 1).padStart(3, "0")}`,
      workspace_id: workspaceId,
      lead_id: leadIds[leadNumber - 1],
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
  ...toDeals("79a948e2-6369-4d74-ae16-39c70687458c", "acme", acmeLeadIds, acmeSeeds),
  ...toDeals("b76f3ef2-d030-40bc-abe1-4def474513dc", "studio", studioLeadIds, studioSeeds),
])
