"use server"

import { z } from "zod"

import { getInvitationByToken } from "@/lib/data/invitations"
import { getCurrentUser } from "@/lib/data/users"
import { mockInvitations } from "@/lib/mocks/invitations"
import { simulateLatency } from "@/lib/mocks/latency"
import { mockWorkspaceMembers } from "@/lib/mocks/workspaces"
import type { ActionResult } from "@/types/actions"

const tokenSchema = z.string().trim().min(1).max(200)

/** Aceita um convite válido: adiciona o usuário ao workspace e marca `accepted_at`. */
export async function acceptInvitation(token: unknown): Promise<ActionResult<{ slug: string }>> {
  const parsed = tokenSchema.safeParse(token)
  if (!parsed.success) return { ok: false, error: "Convite inválido." }

  await simulateLatency()
  const invitation = await getInvitationByToken(parsed.data)
  if (!invitation) return { ok: false, error: "Convite não encontrado." }
  if (invitation.status === "expired") {
    return { ok: false, error: "Este convite expirou. Peça um novo ao administrador." }
  }
  if (invitation.status === "accepted") {
    return { ok: false, error: "Este convite já foi aceito." }
  }

  const user = await getCurrentUser()
  if (invitation.email !== user.email) {
    return { ok: false, error: `Este convite foi enviado para ${invitation.email}.` }
  }

  const now = new Date().toISOString()
  const alreadyMember = mockWorkspaceMembers.some(
    (m) => m.workspace_id === invitation.workspace_id && m.user_id === user.id,
  )
  if (!alreadyMember) {
    mockWorkspaceMembers.push({
      workspace_id: invitation.workspace_id,
      user_id: user.id,
      role: invitation.role,
      created_at: now,
    })
  }

  const stored = mockInvitations.find((i) => i.id === invitation.id)
  if (stored) stored.accepted_at = now

  return { ok: true, data: { slug: invitation.workspace.slug } }
}
