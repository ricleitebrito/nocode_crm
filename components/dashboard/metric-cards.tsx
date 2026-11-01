import { CircleDollarSign, Handshake, Percent, Users, type LucideIcon } from "lucide-react"

import { Card } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"
import type { DashboardMetrics } from "@/lib/data/dashboard"

const integerFormatter = new Intl.NumberFormat("pt-BR")
const percentFormatter = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  maximumFractionDigits: 1,
})

type MetricCardProps = {
  icon: LucideIcon
  label: string
  value: string
  hint: string
}

function MetricCard({ icon: Icon, label, value, hint }: MetricCardProps) {
  return (
    <Card className="space-y-2 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium text-muted-foreground">{label}</h2>
        <Icon className="size-4 text-muted-foreground" aria-hidden />
      </div>
      <p className="truncate text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </Card>
  )
}

function plural(count: number, singular: string, pluralForm: string) {
  return `${integerFormatter.format(count)} ${count === 1 ? singular : pluralForm}`
}

export function MetricCards({ metrics }: { metrics: DashboardMetrics }) {
  const closed = metrics.wonDeals + metrics.lostDeals

  return (
    <section aria-label="Métricas" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <MetricCard
        icon={Users}
        label="Total de leads"
        value={integerFormatter.format(metrics.totalLeads)}
        hint="Contatos cadastrados no workspace"
      />
      <MetricCard
        icon={Handshake}
        label="Negócios abertos"
        value={integerFormatter.format(metrics.openDeals)}
        hint="Em andamento no pipeline"
      />
      <MetricCard
        icon={CircleDollarSign}
        label="Valor do pipeline"
        value={formatCurrency(metrics.pipelineValueCents)}
        hint="Soma dos negócios abertos"
      />
      <MetricCard
        icon={Percent}
        label="Taxa de conversão"
        value={
          metrics.conversionRate === null ? "—" : percentFormatter.format(metrics.conversionRate)
        }
        hint={
          closed === 0
            ? "Nenhum negócio fechado ainda"
            : `${plural(metrics.wonDeals, "ganho", "ganhos")} de ${plural(closed, "fechado", "fechados")}`
        }
      />
    </section>
  )
}
