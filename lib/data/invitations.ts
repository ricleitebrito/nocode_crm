import "server-only"

import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import type {
  Invitation,
  InvitationDetails,
  InvitationStatus,
  PendingInvitation,
} from "@/types/domain"

const INVITATION_COLUMNS =
  "id, workspace_id, email, role, token, expires_at, accepted_at, created_at"

/** Formato aceito para tokens: hex gerado pelo banco/servidor (e os tokens legíveis do seed). */
const TOKEN_PATTERN = /^[A-Za-z0-9-]{1,200}$/

export function getInvitationStatus(
  invitation: Pick<Invitation, "accepted_at" | "expires_at">,
  now = new Date(),
): InvitationStatus {
  if (invitation.accepted_at) return "accepted"
  if (new Date(invitation.expires_at) <= now) return "expired"
  return "valid"
}

/**
 * Convite pelo token, com o workspace de destino; `null` se não existir.
 * Usa a service role: quem abre o link ainda não é membro (o RLS de `invitations`
 * só mostra convites a admins). O token é o segredo — só a linha dele é lida.
 */
export async function getInvitationByToken(token: string): Promise<InvitationDetails | null> {
  if (!TOKEN_PATTERN.test(token)) return null
  const { data, error } = await createAdminClient()
    .from("invitations")
    .select(`${INVITATION_COLUMNS}, workspace:workspaces!inner(id, name, slug)`)
    .eq("token", token)
    .maybeSingle()
  if (error) throw new Error("Não foi possível carregar o convite.", { cause: error })
  if (!data) return null
  return { ...data, status: getInvitationStatus(data) }
}

/**
 * Convites não aceitos do workspace (válidos e expirados), mais recentes primeiro.
 * RLS: só admins enxergam convites; para membros a lista vem vazia.
 */
export async function getPendingInvitations(workspaceId: string): Promise<PendingInvitation[]> {
  const { data, error } = await createClient()
    .from("invitations")
    .select(INVITATION_COLUMNS)
    .eq("workspace_id", workspaceId)
    .is("accepted_at", null)
    .order("created_at", { ascending: false })
  if (error) throw new Error("Não foi possível carregar os convites.", { cause: error })

  const now = new Date()
  return data.map((invitation) => ({
    ...invitation,
    status: getInvitationStatus(invitation, now) === "valid" ? "valid" : "expired",
  }))
}
