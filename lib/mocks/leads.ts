import { sharedMock } from "@/lib/mocks/store"
import type { Lead, LeadStatus } from "@/types/domain"

type Seed = [
  name: string,
  company: string | null,
  jobTitle: string | null,
  status: LeadStatus,
  ownerId: string | null,
  /** Dias atrás em relação a 2026-10-31 (data de criação). */
  daysAgo: number,
]

// Leads do workspace "Acme Vendas" (ws-1), cujos membros são user-1, user-2 e user-3.
const acmeSeeds: Seed[] = [
  [
    "Mariana Costa",
    "Padaria Pão Dourado",
    "Proprietária",
    "new",
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    0,
  ],
  [
    "Rafael Oliveira",
    "TechNova Sistemas",
    "Diretor de TI",
    "contacted",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    1,
  ],
  [
    "Juliana Martins",
    "Clínica Bem Estar",
    "Gerente administrativa",
    "qualified",
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    2,
  ],
  [
    "Pedro Almeida",
    "Construtora Alicerce",
    "Engenheiro",
    "customer",
    "4159cf4f-2851-4d35-ad89-e3a899a92015",
    3,
  ],
  ["Fernanda Rocha", "Moda Bella", "Sócia", "new", null, 4],
  [
    "Lucas Ferreira",
    "AgroSul Insumos",
    "Comprador",
    "unqualified",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    6,
  ],
  [
    "Camila Ribeiro",
    "Escola Aprender",
    "Diretora",
    "contacted",
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    7,
  ],
  [
    "Thiago Carvalho",
    "Logística Rápida",
    "Gerente de operações",
    "qualified",
    "4159cf4f-2851-4d35-ad89-e3a899a92015",
    9,
  ],
  ["Beatriz Gomes", null, "Consultora autônoma", "new", "6bec5fb2-eded-4140-a6bd-aae18987c671", 10],
  [
    "Gustavo Barbosa",
    "Auto Peças Central",
    "Gerente de compras",
    "customer",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    12,
  ],
  [
    "Larissa Pinto",
    "Studio Yoga Leve",
    "Proprietária",
    "contacted",
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    14,
  ],
  ["Diego Araújo", "Fintech Cofre", "CTO", "qualified", "4159cf4f-2851-4d35-ad89-e3a899a92015", 15],
  [
    "Aline Cardoso",
    "Hotel Mar Azul",
    "Gerente comercial",
    "new",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    17,
  ],
  ["Bruno Teixeira", "Farmácia Saúde+", "Farmacêutico responsável", "unqualified", null, 19],
  [
    "Patrícia Mendes",
    "Imobiliária Lar",
    "Corretora",
    "contacted",
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    21,
  ],
  [
    "Ricardo Nunes",
    "Distribuidora Norte",
    "Diretor comercial",
    "customer",
    "4159cf4f-2851-4d35-ad89-e3a899a92015",
    24,
  ],
  [
    "Vanessa Lopes",
    "Pet Shop Amigo Fiel",
    "Proprietária",
    "new",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    26,
  ],
  [
    "Eduardo Moreira",
    "Gráfica Impacto",
    "Gerente",
    "qualified",
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    28,
  ],
  [
    "Tatiane Freitas",
    "Contabilidade Exata",
    "Contadora",
    "contacted",
    "4159cf4f-2851-4d35-ad89-e3a899a92015",
    31,
  ],
  [
    "Marcelo Dias",
    "Academia Força Total",
    "Sócio",
    "new",
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    34,
  ],
  [
    "Renata Castro",
    "Buffet Celebrar",
    "Coordenadora de eventos",
    "customer",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    38,
  ],
  [
    "André Monteiro",
    "Software House Pixel",
    "CEO",
    "qualified",
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    42,
  ],
  [
    "Gabriela Azevedo",
    "Óptica Visão",
    "Gerente de loja",
    "unqualified",
    "4159cf4f-2851-4d35-ad89-e3a899a92015",
    45,
  ],
  ["Felipe Correia", "Transportes Via Sul", "Analista de compras", "contacted", null, 50],
  [
    "Isabela Santos",
    "Cosméticos Natura Viva",
    "Gerente de marketing",
    "new",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    55,
  ],
  [
    "Rodrigo Vieira",
    "Metalúrgica Aço Forte",
    "Supervisor",
    "customer",
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    61,
  ],
  [
    "Natália Barros",
    "Restaurante Sabor Caseiro",
    "Proprietária",
    "contacted",
    "4159cf4f-2851-4d35-ad89-e3a899a92015",
    68,
  ],
  [
    "Leonardo Cunha",
    "Energia Solar Brasil",
    "Engenheiro comercial",
    "qualified",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    75,
  ],
  [
    "Carolina Duarte",
    "Agência Criativa 360",
    "Diretora de atendimento",
    "new",
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    84,
  ],
  [
    "Henrique Pires",
    "Seguradora Confiança",
    "Corretor",
    "unqualified",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    96,
  ],
  [
    "Sabrina Melo",
    "Laboratório Vida",
    "Gerente de qualidade",
    "qualified",
    "4159cf4f-2851-4d35-ad89-e3a899a92015",
    110,
  ],
  ["Vinícius Ramos", null, null, "new", null, 125],
]

// Alguns leads no "Studio Criativo" (ws-2); "Consultoria Pereira" (ws-3) fica vazio de propósito.
const studioSeeds: Seed[] = [
  [
    "Paula Fernandes",
    "Café Aroma",
    "Proprietária",
    "contacted",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    2,
  ],
  [
    "Marcos Silva",
    "Editora Página",
    "Editor-chefe",
    "new",
    "6bec5fb2-eded-4140-a6bd-aae18987c671",
    5,
  ],
  [
    "Lívia Prado",
    "ONG Semear",
    "Coordenadora",
    "qualified",
    "d2a4d628-76eb-40f6-ae99-a2e24a4d559b",
    11,
  ],
]

const BASE_DATE = Date.UTC(2026, 9, 31, 15, 0, 0) // 31/10/2026 12:00 em São Paulo
const DAY_MS = 24 * 60 * 60 * 1000

function emailFor(name: string, company: string | null): string {
  const [first, ...rest] = name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().split(" ")
  const domain = company
    ? company
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "")
        .slice(0, 18) + ".com.br"
    : "gmail.com"
  return `${first}.${rest.at(-1)}@${domain}`
}

function toLeads(workspaceId: string, prefix: string, seeds: Seed[]): Lead[] {
  return seeds.map(([name, company, jobTitle, status, ownerId, daysAgo], index) => {
    const createdAt = new Date(BASE_DATE - daysAgo * DAY_MS - index * 37 * 60 * 1000).toISOString()
    const ddd = 11 + (index % 9) * 10
    return {
      id: `${prefix}-${String(index + 1).padStart(3, "0")}`,
      workspace_id: workspaceId,
      name,
      email: index % 11 === 7 ? null : emailFor(name, company),
      phone:
        index % 9 === 4
          ? null
          : `(${ddd}) 9${String(8100 + index * 37).slice(0, 4)}-${String(1000 + index * 211).slice(-4)}`,
      company,
      job_title: jobTitle,
      status,
      owner_id: ownerId,
      created_at: createdAt,
      updated_at: createdAt,
    }
  })
}

export const mockLeads = sharedMock<Lead[]>("leads", () => [
  ...toLeads("79a948e2-6369-4d74-ae16-39c70687458c", "lead-acme", acmeSeeds),
  ...toLeads("b76f3ef2-d030-40bc-abe1-4def474513dc", "lead-studio", studioSeeds),
])
