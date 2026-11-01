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
  ["Mariana Costa", "Padaria Pão Dourado", "Proprietária", "new", "user-1", 0],
  ["Rafael Oliveira", "TechNova Sistemas", "Diretor de TI", "contacted", "user-2", 1],
  ["Juliana Martins", "Clínica Bem Estar", "Gerente administrativa", "qualified", "user-1", 2],
  ["Pedro Almeida", "Construtora Alicerce", "Engenheiro", "customer", "user-3", 3],
  ["Fernanda Rocha", "Moda Bella", "Sócia", "new", null, 4],
  ["Lucas Ferreira", "AgroSul Insumos", "Comprador", "unqualified", "user-2", 6],
  ["Camila Ribeiro", "Escola Aprender", "Diretora", "contacted", "user-1", 7],
  ["Thiago Carvalho", "Logística Rápida", "Gerente de operações", "qualified", "user-3", 9],
  ["Beatriz Gomes", null, "Consultora autônoma", "new", "user-1", 10],
  ["Gustavo Barbosa", "Auto Peças Central", "Gerente de compras", "customer", "user-2", 12],
  ["Larissa Pinto", "Studio Yoga Leve", "Proprietária", "contacted", "user-1", 14],
  ["Diego Araújo", "Fintech Cofre", "CTO", "qualified", "user-3", 15],
  ["Aline Cardoso", "Hotel Mar Azul", "Gerente comercial", "new", "user-2", 17],
  ["Bruno Teixeira", "Farmácia Saúde+", "Farmacêutico responsável", "unqualified", null, 19],
  ["Patrícia Mendes", "Imobiliária Lar", "Corretora", "contacted", "user-1", 21],
  ["Ricardo Nunes", "Distribuidora Norte", "Diretor comercial", "customer", "user-3", 24],
  ["Vanessa Lopes", "Pet Shop Amigo Fiel", "Proprietária", "new", "user-2", 26],
  ["Eduardo Moreira", "Gráfica Impacto", "Gerente", "qualified", "user-1", 28],
  ["Tatiane Freitas", "Contabilidade Exata", "Contadora", "contacted", "user-3", 31],
  ["Marcelo Dias", "Academia Força Total", "Sócio", "new", "user-1", 34],
  ["Renata Castro", "Buffet Celebrar", "Coordenadora de eventos", "customer", "user-2", 38],
  ["André Monteiro", "Software House Pixel", "CEO", "qualified", "user-1", 42],
  ["Gabriela Azevedo", "Óptica Visão", "Gerente de loja", "unqualified", "user-3", 45],
  ["Felipe Correia", "Transportes Via Sul", "Analista de compras", "contacted", null, 50],
  ["Isabela Santos", "Cosméticos Natura Viva", "Gerente de marketing", "new", "user-2", 55],
  ["Rodrigo Vieira", "Metalúrgica Aço Forte", "Supervisor", "customer", "user-1", 61],
  ["Natália Barros", "Restaurante Sabor Caseiro", "Proprietária", "contacted", "user-3", 68],
  ["Leonardo Cunha", "Energia Solar Brasil", "Engenheiro comercial", "qualified", "user-2", 75],
  ["Carolina Duarte", "Agência Criativa 360", "Diretora de atendimento", "new", "user-1", 84],
  ["Henrique Pires", "Seguradora Confiança", "Corretor", "unqualified", "user-2", 96],
  ["Sabrina Melo", "Laboratório Vida", "Gerente de qualidade", "qualified", "user-3", 110],
  ["Vinícius Ramos", null, null, "new", null, 125],
]

// Alguns leads no "Studio Criativo" (ws-2); "Consultoria Pereira" (ws-3) fica vazio de propósito.
const studioSeeds: Seed[] = [
  ["Paula Fernandes", "Café Aroma", "Proprietária", "contacted", "user-2", 2],
  ["Marcos Silva", "Editora Página", "Editor-chefe", "new", "user-1", 5],
  ["Lívia Prado", "ONG Semear", "Coordenadora", "qualified", "user-2", 11],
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
  ...toLeads("ws-1", "lead-acme", acmeSeeds),
  ...toLeads("ws-2", "lead-studio", studioSeeds),
])
