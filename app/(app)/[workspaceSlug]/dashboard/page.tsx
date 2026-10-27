import { LayoutDashboard } from "lucide-react"
import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/page-header"
import { EmptyState } from "@/components/shared/empty-state"

export const metadata: Metadata = { title: "Dashboard" }

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Visão geral das suas vendas." />
      <EmptyState
        icon={LayoutDashboard}
        title="Seu painel aparece aqui"
        description="Métricas de leads, valor do pipeline, funil de conversão e prazos próximos."
      />
    </div>
  )
}
