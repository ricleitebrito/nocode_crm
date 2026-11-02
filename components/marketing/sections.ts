/** Âncoras das seções da landing page (header, footer e CTAs). */
export const landingSections = {
  features: "funcionalidades",
  pricing: "planos",
} as const

export const landingNav = [
  { label: "Funcionalidades", href: `/#${landingSections.features}` },
  { label: "Planos", href: `/#${landingSections.pricing}` },
] as const
