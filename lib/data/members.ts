import "server-only"

import { mockProfiles, mockUserEmails } from "@/lib/mocks/users"
import { mockWorkspaceMembers } from "@/lib/mocks/workspaces"
import type { MemberWithProfile, WorkspaceMemberDetails } from "@/types/domain"

/** Membros do workspace com perfil, ordenados por nome. */
export async function getWorkspaceMembers(workspaceId: string): Promise<MemberWithProfile[]> {
  return mockWorkspaceMembers
    .filter((m) => m.workspace_id === workspaceId)
    .flatMap((m) => {
      const profile = mockProfiles.find((p) => p.id === m.user_id)
      return profile ? [{ ...profile, role: m.role }] : []
    })
    .sort((a, b) => a.full_name.localeCompare(b.full_name, "pt-BR"))
}

/** Membros com e-mail e data de entrada (tela de membros), ordenados por nome. */
export async function getWorkspaceMemberDetails(
  workspaceId: string,
): Promise<WorkspaceMemberDetails[]> {
  return mockWorkspaceMembers
    .filter((m) => m.workspace_id === workspaceId)
    .flatMap((m) => {
      const profile = mockProfiles.find((p) => p.id === m.user_id)
      if (!profile) return []
      return [
        {
          ...profile,
          role: m.role,
          email: mockUserEmails[profile.id] ?? "",
          joined_at: m.created_at,
        },
      ]
    })
    .sort((a, b) => a.full_name.localeCompare(b.full_name, "pt-BR"))
}
