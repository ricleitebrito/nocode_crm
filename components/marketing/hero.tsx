import { ArrowRight } from "lucide-react"
import Link from "next/link"

import { KanbanPreview } from "@/components/marketing/kanban-preview"
import { landingSections } from "@/components/marketing/sections"
import { Button } from "@/components/ui/button"
import { plans } from "@/lib/config/plans"
import { siteConfig } from "@/lib/config/site"

export function Hero() {
  const { members, leads } = plans.free.limits

  return (
    <section aria-labelledby="hero-title" className="border-b">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-12 px-4 py-16 sm:px-6 sm:py-24">
        <div className="flex max-w-3xl flex-col items-center gap-6 text-center">
          <p className="inline-flex items-center rounded-full border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            CRM para PMEs, freelancers e pequenos times
          </p>
          <h1
            id="hero-title"
            className="text-balance text-4xl font-bold tracking-tight sm:text-5xl"
          >
            Organize suas vendas sem complicação
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
            {siteConfig.description}
          </p>
          <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <Button asChild size="lg">
              <Link href="/signup">
                Começar grátis
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={`#${landingSections.pricing}`}>Ver planos</Link>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Grátis para até {members} colaboradores e {leads} leads. Sem cartão de crédito.
          </p>
        </div>

        <KanbanPreview className="w-full max-w-5xl" />
      </div>
    </section>
  )
}
