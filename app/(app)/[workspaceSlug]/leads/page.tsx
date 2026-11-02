import { SearchX, Users } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { LimitBanner } from "@/components/billing/limit-banner"
import { PageHeader } from "@/components/layout/page-header"
import { LeadsPagination } from "@/components/leads/leads-pagination"
import { LeadsTable } from "@/components/leads/leads-table"
import { LeadsToolbar } from "@/components/leads/leads-toolbar"
import { NewLeadButton } from "@/components/leads/new-lead-button"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { plans } from "@/lib/config/plans"
import { countLeads, getLeads } from "@/lib/data/leads"
import { getWorkspaceMembers } from "@/lib/data/members"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"
import { leadFiltersSchema } from "@/lib/validations/lead"
import { firstParam, type SearchParams } from "@/lib/validations/search-params"

export const metadata: Metadata = { title: "Leads" }

type LeadsPageProps = {
  params: { workspaceSlug: string }
  searchParams: SearchParams
}

export default async function LeadsPage({ params, searchParams }: LeadsPageProps) {
  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, params.workspaceSlug)
  if (!workspace) notFound()

  const filters = leadFiltersSchema.parse(
    Object.fromEntries(
      Object.entries(searchParams).map(([key, value]) => [key, firstParam(value)]),
    ),
  )
  const [leads, totalInWorkspace, members] = await Promise.all([
    getLeads(workspace.id, filters),
    countLeads(workspace.id),
    getWorkspaceMembers(workspace.id),
  ])

  const basePath = `/${workspace.slug}/leads`
  const newLeadButtonProps = { workspaceSlug: workspace.slug, members, currentUserId: user.id }

  function hrefForPage(page: number) {
    const query = new URLSearchParams()
    for (const [key, value] of Object.entries(filters)) {
      if (key !== "page" && value !== undefined) query.set(key, String(value))
    }
    if (page > 1) query.set("page", String(page))
    const search = query.toString()
    return search ? `${basePath}?${search}` : basePath
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leads"
        description="Seus contatos e oportunidades."
        actions={totalInWorkspace > 0 && <NewLeadButton {...newLeadButtonProps} />}
      />

      <LimitBanner
        resource="leads"
        used={totalInWorkspace}
        limit={plans[workspace.plan].limits.leads}
        planName={plans[workspace.plan].name}
        workspaceSlug={workspace.slug}
        isAdmin={workspace.role === "admin"}
      />

      {totalInWorkspace === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum lead ainda"
          description="Cadastre seus primeiros contatos para acompanhar cada oportunidade."
          action={<NewLeadButton {...newLeadButtonProps} label="Cadastrar lead" />}
        />
      ) : (
        <>
          <LeadsToolbar members={members} filters={filters} />
          {leads.total === 0 ? (
            <EmptyState
              icon={SearchX}
              title="Nenhum lead encontrado"
              description="Nenhum lead corresponde à busca e aos filtros aplicados."
              action={
                <Button asChild variant="outline">
                  <Link href={basePath}>Limpar filtros</Link>
                </Button>
              }
            />
          ) : (
            <div className="space-y-4">
              <LeadsTable workspaceSlug={workspace.slug} leads={leads.items} members={members} />
              <LeadsPagination
                page={leads.page}
                pageCount={leads.pageCount}
                pageSize={leads.pageSize}
                total={leads.total}
                hrefForPage={hrefForPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
