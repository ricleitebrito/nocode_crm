import "server-only"

import { createClient } from "@/lib/supabase/server"
import type { MemberWithProfile, WorkspaceMemberDetails } from "@/types/domain"

/** Nome exibido: cadastro via link mágico não informa nome (mesma regra de `getOptionalUser`). */
function displayName(fullName: string, email: string): string {
  return fullName || email.split("@")[0] || "Usuário"
}

/**
 * Membros do workspace com perfil, ordenados por nome (selects de responsável, limites do plano).
 * O responsável de um lead/negócio precisa ser membro real (FK composta).
 */
export async function getWorkspaceMembers(workspaceId: string): Promise<MemberWithProfile[]> {
  const details = await getWorkspaceMemberDetails(workspaceId)
  return details.map(({ id, full_name, avatar_url, role }) => ({ id, full_name, avatar_url, role }))
}

/** Membros com e-mail e data de entrada (tela de membros), ordenados por nome. */
export async function getWorkspaceMemberDetails(
  workspaceId: string,
): Promise<WorkspaceMemberDetails[]> {
  const { data, error } = await createClient()
    .from("workspace_members")
    .select("role, created_at, profile:profiles!inner(id, full_name, avatar_url, email)")
    .eq("workspace_id", workspaceId)
  if (error) throw new Error("Não foi possível carregar os membros.", { cause: error })

  return data
    .map(({ role, created_at, profile }) => ({
      ...profile,
      full_name: displayName(profile.full_name, profile.email),
      role,
      joined_at: created_at,
    }))
    .sort((a, b) => a.full_name.localeCompare(b.full_name, "pt-BR"))
}
