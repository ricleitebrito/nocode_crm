export const siteConfig = {
  name: "NoCode CRM",
  tagline: "O CRM simples para pequenos times venderem mais.",
  description:
    "CRM simples e acessível para PMEs, freelancers e pequenos times comerciais. Gerencie leads, pipeline de vendas e atividades em um só lugar.",
  keywords: ["CRM", "pipeline de vendas", "gestão de leads", "Kanban de vendas", "CRM para PMEs"],
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  locale: "pt-BR",
  timeZone: "America/Sao_Paulo",
} as const

export type SiteConfig = typeof siteConfig
