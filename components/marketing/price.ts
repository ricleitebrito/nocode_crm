const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/** Preço de plano sem centavos quando redondo ("R$ 49"). */
export function formatPlanPrice(cents: number): string {
  return priceFormatter.format(cents / 100)
}
