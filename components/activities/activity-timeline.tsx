import { DeleteActivityButton } from "@/components/activities/delete-activity-button"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { getActivityType } from "@/lib/config/activities"
import { formatDateTime } from "@/lib/utils"
import type { ActivityWithAuthor } from "@/types/domain"

type ActivityTimelineProps = {
  workspaceSlug: string
  /** Já ordenadas por `occurred_at` desc (ver `getActivitiesByLead`). */
  activities: ActivityWithAuthor[]
  /** Se o usuário atual pode excluir a atividade (autor ou admin). */
  canDelete: (activity: ActivityWithAuthor) => boolean
}

export function ActivityTimeline({ workspaceSlug, activities, canDelete }: ActivityTimelineProps) {
  return (
    <ol className="space-y-6" aria-label="Histórico de atividades">
      {activities.map((activity, index) => {
        const { label, icon: Icon } = getActivityType(activity.type)
        const when = formatDateTime(activity.occurred_at)
        const isLast = index === activities.length - 1
        return (
          <li key={activity.id} className="relative flex gap-3">
            {!isLast && (
              <span aria-hidden className="absolute -bottom-6 left-4 top-9 w-px bg-border" />
            )}
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full border bg-background">
              <Icon className="size-4 text-muted-foreground" aria-hidden />
            </div>
            <div className="min-w-0 flex-1 space-y-1.5 pt-1">
              <div className="flex items-start gap-2">
                <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 text-sm">
                  <span className="font-medium">{label}</span>
                  <time
                    dateTime={activity.occurred_at}
                    className="text-xs tabular-nums text-muted-foreground"
                  >
                    {when}
                  </time>
                </p>
                {canDelete(activity) && (
                  <DeleteActivityButton
                    workspaceSlug={workspaceSlug}
                    activityId={activity.id}
                    summary={`${label} de ${when}`}
                  />
                )}
              </div>
              <p className="whitespace-pre-wrap break-words text-sm">{activity.description}</p>
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                {activity.author ? (
                  <>
                    <UserAvatar user={activity.author} className="size-5" />
                    {activity.author.full_name}
                  </>
                ) : (
                  "Usuário removido"
                )}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function ActivityTimelineSkeleton({ items = 3 }: { items?: number }) {
  return (
    <div className="space-y-6" aria-hidden>
      {Array.from({ length: items }, (_, i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2 pt-1">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  )
}
