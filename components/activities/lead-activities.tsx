import { History } from "lucide-react"

import { ActivitiesError } from "@/components/activities/activities-error"
import {
  ActivityTimeline,
  ActivityTimelineSkeleton,
} from "@/components/activities/activity-timeline"
import { NewActivityButton } from "@/components/activities/new-activity-button"
import { EmptyState } from "@/components/shared/empty-state"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { getActivitiesByLead } from "@/lib/data/activities"
import type { ActivityWithAuthor, WorkspaceWithRole } from "@/types/domain"

type LeadActivitiesProps = {
  workspace: WorkspaceWithRole
  leadId: string
  currentUserId: string
}

/** Card de atividades do lead: cabeçalho com ação, timeline e estados vazio/erro. */
export async function LeadActivities({ workspace, leadId, currentUserId }: LeadActivitiesProps) {
  let activities: ActivityWithAuthor[]
  try {
    activities = await getActivitiesByLead(workspace.id, leadId)
  } catch (error) {
    console.error("Falha ao carregar atividades do lead", leadId, error)
    return (
      <ActivitiesCard>
        <ActivitiesError />
      </ActivitiesCard>
    )
  }

  const isAdmin = workspace.role === "admin"

  return (
    <ActivitiesCard
      count={activities.length}
      action={
        activities.length > 0 && (
          <NewActivityButton
            workspaceSlug={workspace.slug}
            leadId={leadId}
            variant="outline"
            size="sm"
          />
        )
      }
    >
      {activities.length === 0 ? (
        <EmptyState
          icon={History}
          title="Nenhuma atividade registrada"
          description="Ligações, e-mails, reuniões e notas sobre este lead vão aparecer aqui em ordem cronológica."
          action={<NewActivityButton workspaceSlug={workspace.slug} leadId={leadId} />}
        />
      ) : (
        <ActivityTimeline
          workspaceSlug={workspace.slug}
          activities={activities}
          canDelete={(activity) => isAdmin || activity.author_id === currentUserId}
        />
      )}
    </ActivitiesCard>
  )
}

function ActivitiesCard({
  count,
  action,
  children,
}: {
  count?: number
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
        <CardTitle className="text-base">
          Atividades
          {count ? (
            <span className="ml-2 text-sm font-normal tabular-nums text-muted-foreground">
              {count}
            </span>
          ) : null}
        </CardTitle>
        {action}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export function LeadActivitiesSkeleton() {
  return (
    <Card className="shadow-sm" aria-busy="true" aria-label="Carregando atividades">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-8 w-40" />
      </CardHeader>
      <CardContent>
        <ActivityTimelineSkeleton />
      </CardContent>
    </Card>
  )
}
