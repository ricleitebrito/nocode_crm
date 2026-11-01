import "server-only"

import { mockActivities } from "@/lib/mocks/activities"
import { mockProfiles } from "@/lib/mocks/users"
import type { ActivityWithAuthor } from "@/types/domain"

/** Atividades do lead (apenas do workspace informado), mais recentes primeiro. */
export async function getActivitiesByLead(
  workspaceId: string,
  leadId: string,
): Promise<ActivityWithAuthor[]> {
  return mockActivities
    .filter((a) => a.workspace_id === workspaceId && a.lead_id === leadId)
    .sort(
      (a, b) =>
        b.occurred_at.localeCompare(a.occurred_at) || b.created_at.localeCompare(a.created_at),
    )
    .map((activity) => ({
      ...activity,
      author: mockProfiles.find((p) => p.id === activity.author_id) ?? null,
    }))
}
