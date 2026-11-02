import { Plus } from "lucide-react"

import { getPipelineStage, type PipelineStageKey } from "@/lib/config/pipeline"
import { cn, formatCurrency } from "@/lib/utils"

/*
 * Ilustração estática do Kanban para o hero. Os dados são texto de marketing
 * (não vêm de um workspace), por isso ficam aqui e não em `lib/data/`.
 */

type PreviewCard = {
  title: string
  company: string
  valueCents: number
  initials: string
  due?: string
}

const columns: { stage: PipelineStageKey; cards: PreviewCard[]; className?: string }[] = [
  {
    stage: "new_lead",
    cards: [
      {
        title: "Sistema de pedidos",
        company: "Padaria Pão Quente",
        valueCents: 480_000,
        initials: "AS",
      },
      {
        title: "Agenda de pacientes",
        company: "Clínica Bem-Estar",
        valueCents: 720_000,
        initials: "BL",
      },
    ],
  },
  {
    stage: "contacted",
    cards: [
      {
        title: "Gestão de matrículas",
        company: "Escola Aprender",
        valueCents: 1_200_000,
        initials: "CM",
        due: "Em 3 dias",
      },
    ],
  },
  {
    stage: "proposal_sent",
    className: "hidden sm:flex",
    cards: [
      {
        title: "Integração financeira",
        company: "Fintech Norte",
        valueCents: 5_400_000,
        initials: "AS",
        due: "Vence amanhã",
      },
      {
        title: "Reservas do hotel",
        company: "Hotel Mar Azul",
        valueCents: 1_580_000,
        initials: "BL",
      },
    ],
  },
  {
    stage: "negotiation",
    className: "hidden md:flex",
    cards: [
      {
        title: "Expansão imobiliária",
        company: "Imobiliária Lar",
        valueCents: 960_000,
        initials: "CM",
      },
    ],
  },
]

export function KanbanPreview({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Exemplo do pipeline Kanban do NoCode CRM, com negócios distribuídos pelas etapas de venda"
      className={cn("overflow-hidden rounded-xl border bg-card shadow-sm", className)}
    >
      <div aria-hidden className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">Pipeline</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
            6 negócios
          </span>
        </div>
        <span className="flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
          <Plus className="size-3" />
          Novo negócio
        </span>
      </div>

      <div aria-hidden className="flex gap-3 bg-muted p-3 sm:p-4">
        {columns.map(({ stage, cards, className: columnClassName }) => {
          const meta = getPipelineStage(stage)
          const total = cards.reduce((sum, card) => sum + card.valueCents, 0)
          return (
            <div key={stage} className={cn("flex min-w-0 flex-1 flex-col gap-2", columnClassName)}>
              <div className="flex items-center gap-2 px-1">
                <span className={cn("size-2 shrink-0 rounded-full", meta.dotClassName)} />
                <span className="truncate text-xs font-medium">{meta.label}</span>
                <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                  {cards.length}
                </span>
              </div>
              <p className="px-1 text-xs tabular-nums text-muted-foreground">
                {formatCurrency(total)}
              </p>
              {cards.map((card) => (
                <div
                  key={card.title}
                  className="space-y-2 rounded-lg border bg-card p-3 text-left shadow-sm"
                >
                  <div className="space-y-0.5">
                    <p className="truncate text-xs font-medium">{card.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{card.company}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tabular-nums">
                      {formatCurrency(card.valueCents)}
                    </span>
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-medium">
                      {card.initials}
                    </span>
                  </div>
                  {card.due ? (
                    <span className="inline-block rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-medium text-warning-strong">
                      {card.due}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
