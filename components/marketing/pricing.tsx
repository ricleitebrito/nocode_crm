import { Check } from "lucide-react"
import Link from "next/link"

import { formatPlanPrice } from "@/components/marketing/price"
import { landingSections } from "@/components/marketing/sections"
import { Button } from "@/components/ui/button"
import { plans, type Plan } from "@/lib/config/plans"
import { cn } from "@/lib/utils"

type PlanCta = { label: string; note: string; highlighted: boolean }

const planCtas: Record<Plan["id"], PlanCta> = {
  free: {
    label: "Começar grátis",
    note: "Sem cartão de crédito.",
    highlighted: false,
  },
  pro: {
    label: "Começar com o Pro",
    note: "Crie a conta e faça o upgrade nas configurações do workspace.",
    highlighted: true,
  },
}

export function Pricing() {
  return (
    <section
      id={landingSections.pricing}
      aria-labelledby="pricing-title"
      className="scroll-mt-16 border-b bg-muted"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <h2 id="pricing-title" className="text-3xl font-bold tracking-tight">
            Planos simples, sem surpresas
          </h2>
          <p className="text-base text-muted-foreground">
            Comece de graça e mude para o Pro quando o time crescer.
          </p>
        </div>

        <ul className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
          {Object.values(plans).map((plan) => {
            const cta = planCtas[plan.id]
            return (
              <li
                key={plan.id}
                className={cn(
                  "relative flex flex-col rounded-lg border bg-card p-6 shadow-sm sm:p-8",
                  cta.highlighted && "border-primary ring-1 ring-primary",
                )}
              >
                {cta.highlighted ? (
                  <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-0.5 text-xs font-medium text-primary-foreground">
                    Para times em crescimento
                  </span>
                ) : null}
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
                <p className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight tabular-nums">
                    {formatPlanPrice(plan.priceCents)}
                  </span>
                  <span className="text-sm text-muted-foreground">/mês</span>
                </p>
                <ul className="mt-6 flex-1 space-y-3 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-green-700 dark:text-success"
                        aria-hidden
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  size="lg"
                  variant={cta.highlighted ? "default" : "outline"}
                  className="mt-8 w-full"
                >
                  <Link href="/signup">{cta.label}</Link>
                </Button>
                <p className="mt-3 text-center text-xs text-muted-foreground">{cta.note}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
