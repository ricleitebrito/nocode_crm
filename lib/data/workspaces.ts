import "server-only"

import { mockWorkspaceMembers, mockWorkspaces } from "@/lib/mocks/workspaces"
import type { WorkspaceWithRole } from "@/types/domain"

/** Workspaces dos quais o usuário é membro, com o papel dele em cada um. */
export async function getWorkspacesForUser(userId: string): Promise<WorkspaceWithRole[]> {
  return mockWorkspaceMembers
    .filter((m) => m.user_id === userId)
    .flatMap((m) => {
      const workspace = mockWorkspaces.find((w) => w.id === m.workspace_id)
      return workspace ? [{ ...workspace, role: m.role }] : []
    })
}

/** Workspace pelo slug, apenas se o usuário for membro; caso contrário `null`. */
export async function getWorkspaceBySlug(
  userId: string,
  slug: string,
): Promise<WorkspaceWithRole | null> {
  const workspaces = await getWorkspacesForUser(userId)
  return workspaces.find((w) => w.slug === slug) ?? null
}
