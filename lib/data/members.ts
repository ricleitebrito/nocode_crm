import "server-only"

import { mockProfiles, mockUserEmails } from "@/lib/mocks/users"
import { createClient } from "@/lib/supabase/server"
import { mockWorkspaceMembers } from "@/lib/mocks/workspaces"
import type { MemberWithProfile, WorkspaceMemberDetails } from "@/types/domain"

/**
 * Membros do workspace com perfil, ordenados por nome (selects de responsável, limites do plano).
 * Já lê do banco desde a M12: o responsável de um lead precisa ser membro real (FK composta).
 */
export async function getWorkspaceMembers(workspaceId: string): Promise<MemberWithProfile[]> {
  const { data, error } = await createClient()
    .from("workspace_members")
    .select("role, profile:profiles!inner(id, full_name, avatar_url, email)")
    .eq("workspace_id", workspaceId)
  if (error) throw new Error("Não foi possível carregar os membros.", { cause: error })

  return data
    .map(({ role, profile: { email, ...profile } }) => ({
      ...profile,
      // Cadastro via link mágico não informa nome (mesma regra de `getOptionalUser`).
      full_name: profile.full_name || email.split("@")[0] || "Usuário",
      role,
    }))
    .sort((a, b) => a.full_name.localeCompare(b.full_name, "pt-BR"))
}

/*
 * Tela de membros: continua nos mocks até a M15 (convites e papéis), junto com as
 * actions de membros.
 */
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
