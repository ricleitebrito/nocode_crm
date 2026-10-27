export const siteConfig = {
  name: "NoCode CRM",
  description:
    "CRM simples e acessível para PMEs, freelancers e pequenos times comerciais. Gerencie leads, pipeline de vendas e atividades em um só lugar.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  locale: "pt-BR",
  timeZone: "America/Sao_Paulo",
} as const

export type SiteConfig = typeof siteConfig
