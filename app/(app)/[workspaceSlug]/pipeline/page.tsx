import { KanbanSquare, Users } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { PageHeader } from "@/components/layout/page-header"
import { PipelineBoard } from "@/components/pipeline/board"
import { NewDealButton } from "@/components/pipeline/new-deal-button"
import { OwnerFilter } from "@/components/pipeline/owner-filter"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { countDeals, getDealsByWorkspace } from "@/lib/data/deals"
import { getLeadOptions } from "@/lib/data/leads"
import { getWorkspaceMembers } from "@/lib/data/members"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"
import { toDateKey } from "@/lib/utils"
import { dealFiltersSchema } from "@/lib/validations/deal"
import { firstParam, type SearchParams } from "@/lib/validations/search-params"

export const metadata: Metadata = { title: "Pipeline" }

type PipelinePageProps = {
  params: { workspaceSlug: string }
  searchParams: SearchParams
}

export default async function PipelinePage({ params, searchParams }: PipelinePageProps) {
  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, params.workspaceSlug)
  if (!workspace) notFound()

  const filters = dealFiltersSchema.parse({ owner: firstParam(searchParams.owner) })
  const [deals, totalInWorkspace, leads, members] = await Promise.all([
    getDealsByWorkspace(workspace.id, filters),
    countDeals(workspace.id),
    getLeadOptions(workspace.id),
    getWorkspaceMembers(workspace.id),
  ])

  const dealButtonProps = { workspaceSlug: workspace.slug, leads, members, currentUserId: user.id }
  const hasLeads = leads.length > 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pipeline"
        description="Acompanhe seus negócios em cada etapa da venda."
        actions={
          totalInWorkspace > 0 && (
            <>
              <OwnerFilter members={members} currentUserId={user.id} value={filters.owner} />
              <NewDealButton {...dealButtonProps} />
            </>
          )
        }
      />

      {totalInWorkspace === 0 ? (
        hasLeads ? (
          <EmptyState
            icon={KanbanSquare}
            title="Nenhum negócio no pipeline"
            description="Crie um negócio para um dos seus leads e acompanhe-o etapa por etapa até o fechamento."
            action={<NewDealButton {...dealButtonProps} label="Criar negócio" />}
          />
        ) : (
          <EmptyState
            icon={Users}
            title="Cadastre um lead primeiro"
            description="Todo negócio pertence a um lead. Cadastre seus contatos para começar a montar o pipeline."
            action={
              <Button asChild>
                <Link href={`/${workspace.slug}/leads`}>Ir para Leads</Link>
              </Button>
            }
          />
        )
      ) : (
        <PipelineBoard
          // Remonta ao trocar o filtro, para não misturar estados locais de filtros diferentes.
          key={filters.owner ?? "all"}
          workspaceSlug={workspace.slug}
          deals={deals}
          leads={leads}
          members={members}
          currentUserId={user.id}
          todayKey={toDateKey(new Date())}
        />
      )}
    </div>
  )
}
