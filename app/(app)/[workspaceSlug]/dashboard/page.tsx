import { LayoutDashboard } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { FunnelChart } from "@/components/dashboard/funnel-chart"
import { MetricCards } from "@/components/dashboard/metric-cards"
import { UpcomingDeals } from "@/components/dashboard/upcoming-deals"
import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { UPCOMING_DEALS_DAYS } from "@/lib/config/pipeline"
import { getDashboardMetrics, getFunnelData, getUpcomingDeals } from "@/lib/data/dashboard"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"
import { toDateKey } from "@/lib/utils"

export const metadata: Metadata = { title: "Dashboard" }

type DashboardPageProps = {
  params: { workspaceSlug: string }
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, params.workspaceSlug)
  if (!workspace) notFound()

  const todayKey = toDateKey(new Date())
  const [metrics, funnel, upcoming] = await Promise.all([
    getDashboardMetrics(workspace.id),
    getFunnelData(workspace.id),
    getUpcomingDeals(workspace.id, user.id, todayKey),
  ])

  const header = <PageHeader title="Dashboard" description="Visão geral das suas vendas." />
  const totalDeals = funnel.reduce((sum, stage) => sum + stage.count, 0)

  if (metrics.totalLeads === 0 && totalDeals === 0) {
    return (
      <div className="space-y-6">
        {header}
        <EmptyState
          icon={LayoutDashboard}
          title="Seu painel ainda está vazio"
          description="Cadastre seus primeiros leads e crie negócios para acompanhar métricas, funil de conversão e prazos aqui."
          action={
            <Button asChild>
              <Link href={`/${workspace.slug}/leads`}>Cadastrar lead</Link>
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {header}
      <MetricCards metrics={metrics} />

      <div className="grid gap-3 lg:grid-cols-5">
        <Card className="shadow-sm lg:col-span-3">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-base">Funil de vendas</CardTitle>
            <CardDescription>Quantidade de negócios em cada etapa do pipeline.</CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {totalDeals === 0 ? (
              <EmptyState
                icon={LayoutDashboard}
                title="Nenhum negócio ainda"
                description="Crie negócios no pipeline para ver o funil."
                action={
                  <Button asChild variant="outline">
                    <Link href={`/${workspace.slug}/pipeline`}>Ir para o pipeline</Link>
                  </Button>
                }
                className="py-8"
              />
            ) : (
              <FunnelChart data={funnel} />
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm lg:col-span-2">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-base">Meus negócios com prazo próximo</CardTitle>
            <CardDescription>
              Atrasados e com vencimento nos próximos {UPCOMING_DEALS_DAYS} dias.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <UpcomingDeals deals={upcoming} workspaceSlug={workspace.slug} todayKey={todayKey} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
