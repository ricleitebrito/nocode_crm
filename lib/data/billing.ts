import "server-only"

import { getPendingInvitations } from "@/lib/data/invitations"
import { countLeads } from "@/lib/data/leads"
import { getWorkspaceMembers } from "@/lib/data/members"
import type { WorkspaceUsage } from "@/types/domain"

/** Uso do workspace para comparar com os limites do plano (`lib/config/plans.ts`). */
export async function getWorkspaceUsage(workspaceId: string): Promise<WorkspaceUsage> {
  const [members, invitations, leads] = await Promise.all([
    getWorkspaceMembers(workspaceId),
    getPendingInvitations(workspaceId),
    countLeads(workspaceId),
  ])
  return {
    members: members.length,
    pendingInvitations: invitations.filter((i) => i.status === "valid").length,
    leads,
  }
}
