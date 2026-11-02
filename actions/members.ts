"use server"

import { revalidatePath } from "next/cache"

import { idSchema, requireWorkspace } from "@/lib/actions/workspace-context"
import { isWithinLimit, plans } from "@/lib/config/plans"
import { INVITATION_TTL_DAYS } from "@/lib/config/roles"
import { getWorkspaceUsage } from "@/lib/data/billing"
import { getInvitationStatus } from "@/lib/data/invitations"
import { getWorkspaceMemberDetails } from "@/lib/data/members"
import { mockDeals } from "@/lib/mocks/deals"
import { mockInvitations } from "@/lib/mocks/invitations"
import { simulateLatency } from "@/lib/mocks/latency"
import { mockWorkspaceMembers } from "@/lib/mocks/workspaces"
import { inviteMemberSchema, memberRoleSchema } from "@/lib/validations/member"
import { toFieldErrors } from "@/lib/validations/utils"
import type { ActionResult } from "@/types/actions"
import type { Workspace } from "@/types/domain"

/*
 * Fase 1: grava nos mocks em memória e não envia e-mail.
 * Na Fase 2 (M15) o convite é enviado via Resend e as regras são reforçadas por RLS.
 */

const DAY_MS = 24 * 60 * 60 * 1000
const INVITATION_NOT_FOUND = "Convite não encontrado. Ele pode ter sido cancelado."
const MEMBER_NOT_FOUND = "Membro não encontrado. Ele pode ter sido removido."
const SELF_CHANGE = "Você não pode alterar o seu próprio acesso. Peça a outro administrador."

function revalidateMembers(slug: string) {
  // Layout inteiro: os selects de responsável (leads, pipeline) também mudam.
  revalidatePath(`/${slug}`, "layout")
}

function invitationExpiry(): string {
  return new Date(Date.now() + INVITATION_TTL_DAYS * DAY_MS).toISOString()
}

/** Mensagem de limite de colaboradores, ou `null` se ainda houver vaga. */
async function memberLimitError(workspace: Workspace): Promise<string | null> {
  const plan = plans[workspace.plan]
  const usage = await getWorkspaceUsage(workspace.id)
  if (isWithinLimit(plan.limits.members, usage.members + usage.pendingInvitations)) return null
  return `O plano ${plan.name} permite até ${plan.limits.members} colaboradores, contando convites pendentes. Faça upgrade para convidar mais pessoas.`
}

export async function inviteMember(
  workspaceSlug: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const parsed = inviteMemberSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      error: "Revise os campos destacados.",
      fieldErrors: toFieldErrors(parsed.error),
    }
  }
  const { email, role } = parsed.data

  await simulateLatency()
  const members = await getWorkspaceMemberDetails(workspace.id)
  if (members.some((m) => m.email.toLowerCase() === email)) {
    return {
      ok: false,
      error: "Esta pessoa já faz parte do workspace.",
      fieldErrors: { email: "Esta pessoa já é membro do workspace." },
    }
  }
  const now = new Date()
  const duplicate = mockInvitations.some(
    (i) =>
      i.workspace_id === workspace.id &&
      i.email === email &&
      getInvitationStatus(i, now) === "valid",
  )
  if (duplicate) {
    return {
      ok: false,
      error: "Já existe um convite pendente para este e-mail.",
      fieldErrors: { email: "Já existe um convite pendente para este e-mail." },
    }
  }

  const limitError = await memberLimitError(workspace)
  if (limitError) return { ok: false, error: limitError }

  const invitation = {
    id: `inv-${crypto.randomUUID()}`,
    workspace_id: workspace.id,
    email,
    role,
    token: crypto.randomUUID(),
    expires_at: invitationExpiry(),
    accepted_at: null,
    created_at: now.toISOString(),
  }
  mockInvitations.push(invitation)

  revalidateMembers(workspace.slug)
  return { ok: true, data: { id: invitation.id } }
}

/** Gera um novo link (novo token e nova validade) para um convite não aceito. */
export async function resendInvitation(
  workspaceSlug: string,
  invitationId: string,
): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const id = idSchema.safeParse(invitationId)
  if (!id.success) return { ok: false, error: INVITATION_NOT_FOUND }

  await simulateLatency()
  const invitation = mockInvitations.find(
    (i) => i.id === id.data && i.workspace_id === workspace.id && !i.accepted_at,
  )
  if (!invitation) return { ok: false, error: INVITATION_NOT_FOUND }

  // Um convite expirado volta a ocupar vaga ao ser renovado.
  if (getInvitationStatus(invitation) === "expired") {
    const limitError = await memberLimitError(workspace)
    if (limitError) return { ok: false, error: limitError }
  }

  invitation.token = crypto.randomUUID()
  invitation.expires_at = invitationExpiry()

  revalidateMembers(workspace.slug)
  return { ok: true, data: undefined }
}

export async function revokeInvitation(
  workspaceSlug: string,
  invitationId: string,
): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const id = idSchema.safeParse(invitationId)
  if (!id.success) return { ok: false, error: INVITATION_NOT_FOUND }

  await simulateLatency()
  const index = mockInvitations.findIndex(
    (i) => i.id === id.data && i.workspace_id === workspace.id && !i.accepted_at,
  )
  if (index === -1) return { ok: false, error: INVITATION_NOT_FOUND }
  mockInvitations.splice(index, 1)

  revalidateMembers(workspace.slug)
  return { ok: true, data: undefined }
}

export async function updateMemberRole(
  workspaceSlug: string,
  userId: string,
  role: unknown,
): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  const { workspace, user } = ctx

  const id = idSchema.safeParse(userId)
  const parsedRole = memberRoleSchema.safeParse(role)
  if (!id.success) return { ok: false, error: MEMBER_NOT_FOUND }
  if (!parsedRole.success) return { ok: false, error: "Papel inválido." }
  // Como ninguém altera o próprio acesso, sempre resta ao menos um administrador.
  if (id.data === user.id) return { ok: false, error: SELF_CHANGE }

  await simulateLatency()
  const membership = mockWorkspaceMembers.find(
    (m) => m.workspace_id === workspace.id && m.user_id === id.data,
  )
  if (!membership) return { ok: false, error: MEMBER_NOT_FOUND }
  membership.role = parsedRole.data

  revalidateMembers(workspace.slug)
  return { ok: true, data: undefined }
}

/** Remove o membro e deixa sem responsável os leads e negócios dele neste workspace. */
export async function removeMember(workspaceSlug: string, userId: string): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  const { workspace, user } = ctx

  const id = idSchema.safeParse(userId)
  if (!id.success) return { ok: false, error: MEMBER_NOT_FOUND }
  if (id.data === user.id) return { ok: false, error: SELF_CHANGE }

  await simulateLatency()
  const index = mockWorkspaceMembers.findIndex(
    (m) => m.workspace_id === workspace.id && m.user_id === id.data,
  )
  if (index === -1) return { ok: false, error: MEMBER_NOT_FOUND }
  mockWorkspaceMembers.splice(index, 1)

  // Leads no banco: a FK composta zera `owner_id` quando a associação real for removida (M15).
  for (const deal of mockDeals) {
    if (deal.workspace_id === workspace.id && deal.owner_id === id.data) deal.owner_id = null
  }

  revalidateMembers(workspace.slug)
  return { ok: true, data: undefined }
}
