import {
  ArrowLeft,
  Briefcase,
  Building2,
  CalendarPlus,
  Mail,
  Phone,
  RefreshCw,
  UserRound,
  type LucideIcon,
} from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { LeadActivities, LeadActivitiesSkeleton } from "@/components/activities/lead-activities"
import { LeadDetailActions } from "@/components/leads/lead-detail-actions"
import { LeadStatusBadge } from "@/components/leads/lead-status-badge"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getLeadById } from "@/lib/data/leads"
import { getWorkspaceMembers } from "@/lib/data/members"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"
import { formatDate, formatDateTime } from "@/lib/utils"

type LeadPageProps = {
  params: { workspaceSlug: string; leadId: string }
}

async function loadLead(params: LeadPageProps["params"]) {
  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, params.workspaceSlug)
  if (!workspace) return null
  const lead = await getLeadById(workspace.id, params.leadId)
  return lead ? { user, workspace, lead } : null
}

export async function generateMetadata({ params }: LeadPageProps): Promise<Metadata> {
  const data = await loadLead(params)
  return { title: data?.lead.name ?? "Lead não encontrado" }
}

export default async function LeadPage({ params }: LeadPageProps) {
  const data = await loadLead(params)
  if (!data) notFound()
  const { user, workspace, lead } = data
  const members = await getWorkspaceMembers(workspace.id)
  const subtitle = [lead.job_title, lead.company].filter(Boolean).join(" · ")

  return (
    <div className="space-y-6">
      <Link
        href={`/${workspace.slug}/leads`}
        className="inline-flex items-center gap-1 rounded-sm text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Leads
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="break-words text-2xl font-semibold tracking-tight">{lead.name}</h1>
            <LeadStatusBadge status={lead.status} />
          </div>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 gap-2">
          <LeadDetailActions workspaceSlug={workspace.slug} lead={lead} members={members} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <Card className="h-fit shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Informações</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4 text-sm">
              <InfoRow icon={Mail} label="E-mail">
                {lead.email ? (
                  <a
                    href={`mailto:${lead.email}`}
                    className="break-all text-link underline-offset-4 hover:underline"
                  >
                    {lead.email}
                  </a>
                ) : null}
              </InfoRow>
              <InfoRow icon={Phone} label="Telefone">
                {lead.phone ? (
                  <a
                    href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}
                    className="tabular-nums text-link underline-offset-4 hover:underline"
                  >
                    {lead.phone}
                  </a>
                ) : null}
              </InfoRow>
              <InfoRow icon={Building2} label="Empresa">
                {lead.company}
              </InfoRow>
              <InfoRow icon={Briefcase} label="Cargo">
                {lead.job_title}
              </InfoRow>
              <InfoRow icon={UserRound} label="Responsável">
                {lead.owner ? (
                  <span className="flex items-center gap-2">
                    <UserAvatar user={lead.owner} />
                    {lead.owner.full_name}
                  </span>
                ) : null}
              </InfoRow>
              <InfoRow icon={CalendarPlus} label="Criado em">
                <span className="tabular-nums">{formatDate(lead.created_at)}</span>
              </InfoRow>
              <InfoRow icon={RefreshCw} label="Atualizado em">
                <span className="tabular-nums">{formatDateTime(lead.updated_at)}</span>
              </InfoRow>
            </dl>
          </CardContent>
        </Card>

        <Suspense fallback={<LeadActivitiesSkeleton />}>
          <LeadActivities workspace={workspace} leadId={lead.id} currentUserId={user.id} />
        </Suspense>
      </div>
    </div>
  )
}

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="grid grid-cols-[1rem_minmax(0,1fr)] gap-x-3 gap-y-0.5">
      <dt className="col-span-2 grid grid-cols-subgrid items-center text-xs text-muted-foreground">
        <Icon className="size-4 text-muted-foreground" aria-hidden />
        {label}
      </dt>
      <dd className="col-start-2 min-w-0">
        {children ?? <span className="text-muted-foreground">—</span>}
      </dd>
    </div>
  )
}
