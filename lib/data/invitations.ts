import "server-only"

import { mockInvitations } from "@/lib/mocks/invitations"
import { mockWorkspaces } from "@/lib/mocks/workspaces"
import type { Invitation, InvitationDetails, InvitationStatus } from "@/types/domain"

export function getInvitationStatus(
  invitation: Pick<Invitation, "accepted_at" | "expires_at">,
  now = new Date(),
): InvitationStatus {
  if (invitation.accepted_at) return "accepted"
  if (new Date(invitation.expires_at) <= now) return "expired"
  return "valid"
}

/** Convite pelo token, com o workspace de destino; `null` se não existir. */
export async function getInvitationByToken(token: string): Promise<InvitationDetails | null> {
  const invitation = mockInvitations.find((i) => i.token === token)
  if (!invitation) return null

  const workspace = mockWorkspaces.find((w) => w.id === invitation.workspace_id)
  if (!workspace) return null

  return {
    ...invitation,
    status: getInvitationStatus(invitation),
    workspace: { id: workspace.id, name: workspace.name, slug: workspace.slug },
  }
}
