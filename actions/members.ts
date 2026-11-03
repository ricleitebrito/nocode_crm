"use server"

import { randomBytes } from "node:crypto"

import type { PostgrestError } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache"

import InvitationEmail from "@/emails/invitation"
import { idSchema, requireWorkspace } from "@/lib/actions/workspace-context"
import { isWithinLimit, plans } from "@/lib/config/plans"
import { INVITATION_TTL_DAYS, roleLabels } from "@/lib/config/roles"
import { siteConfig } from "@/lib/config/site"
import { getWorkspaceUsage } from "@/lib/data/billing"
import { getInvitationStatus } from "@/lib/data/invitations"
import { sendEmail } from "@/lib/resend/client"
import { isUuid, translateDbError } from "@/lib/supabase/errors"
import { createClient } from "@/lib/supabase/server"
import { formatDate } from "@/lib/utils"
import { inviteMemberSchema, memberRoleSchema } from "@/lib/validations/member"
import { toFieldErrors } from "@/lib/validations/utils"
import type { ActionResult } from "@/types/actions"
import type { CurrentUser, Invitation, Workspace } from "@/types/domain"

/*
 * Convites e membros no Supabase. Tudo aqui exige admin (`requireWorkspace` com
 * `admin: true`) e o RLS repete a regra: só admins leem/alteram convites e
 * alteram/removem membros. A entrada no workspace acontece só pelo aceite do
 * convite (actions/invitations.ts).
 */

const DAY_MS = 24 * 60 * 60 * 1000
const INVITATION_NOT_FOUND = "Convite não encontrado. Ele pode ter sido cancelado."
const MEMBER_NOT_FOUND = "Membro não encontrado. Ele pode ter sido removido."
const SELF_CHANGE = "Você não pode alterar o seu próprio acesso. Peça a outro administrador."
const LAST_ADMIN = "O workspace precisa ter pelo menos um administrador."

type InvitationResult = ActionResult<{ id: string; emailSent: boolean }>

const DUPLICATE_INVITATION = {
  ok: false as const,
  error: "Já existe um convite pendente para este e-mail.",
  fieldErrors: { email: "Já existe um convite pendente para este e-mail." },
}

function revalidateMembers(slug: string) {
  // Layout inteiro: os selects de responsável (leads, pipeline) também mudam.
  revalidatePath(`/${slug}`, "layout")
}

function invitationExpiry(): string {
  return new Date(Date.now() + INVITATION_TTL_DAYS * DAY_MS).toISOString()
}

/** Token do link: 32 bytes aleatórios em hex (mesmo formato do default do banco). */
function newToken(): string {
  return randomBytes(32).toString("hex")
}

/** Mensagem de limite de colaboradores, ou `null` se ainda houver vaga. */
async function memberLimitError(workspace: Workspace): Promise<string | null> {
  const plan = plans[workspace.plan]
  const usage = await getWorkspaceUsage(workspace.id)
  if (isWithinLimit(plan.limits.members, usage.members + usage.pendingInvitations)) return null
  return `O plano ${plan.name} permite até ${plan.limits.members} colaboradores, contando convites pendentes. Faça upgrade para convidar mais pessoas.`
}

/** Envia (ou reenvia) o e-mail do convite. Falha no envio não invalida o convite. */
async function sendInvitationEmail(
  invitation: Pick<Invitation, "email" | "role" | "token" | "expires_at">,
  workspace: Workspace,
  inviter: CurrentUser,
): Promise<boolean> {
  const result = await sendEmail({
    to: invitation.email,
    subject: `${inviter.full_name} convidou você para ${workspace.name} no ${siteConfig.name}`,
    react: InvitationEmail({
      appName: siteConfig.name,
      workspaceName: workspace.name,
      inviterName: inviter.full_name,
      roleLabel: roleLabels[invitation.role].toLowerCase(),
      inviteUrl: `${siteConfig.url}/invite/${encodeURIComponent(invitation.token)}`,
      expiresOn: formatDate(invitation.expires_at),
    }),
  })
  return result.ok
}

function memberWriteError(error: PostgrestError, fallback: string): ActionResult<never> {
  // Trigger `ensure_workspace_has_admin` (hint `last_admin`).
  if (error.code === "P0001" && error.hint === "last_admin") return { ok: false, error: LAST_ADMIN }
  return { ok: false, error: translateDbError(error, fallback) }
}

export async function inviteMember(
  workspaceSlug: string,
  input: unknown,
): Promise<InvitationResult> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  const { workspace, user } = ctx

  const parsed = inviteMemberSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      error: "Revise os campos destacados.",
      fieldErrors: toFieldErrors(parsed.error),
    }
  }
  const { email, role } = parsed.data
  const supabase = createClient()

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("user_id, profile:profiles!inner(email)")
    .eq("workspace_id", workspace.id)
    .eq("profile.email", email)
    .maybeSingle()
  if (memberError) return memberWriteError(memberError, "Não foi possível criar o convite.")
  if (member) {
    return {
      ok: false,
      error: "Esta pessoa já faz parte do workspace.",
      fieldErrors: { email: "Esta pessoa já é membro do workspace." },
    }
  }

  // Índice único: no máximo um convite não aceito por e-mail em cada workspace.
  const { data: existing, error: existingError } = await supabase
    .from("invitations")
    .select("id, accepted_at, expires_at")
    .eq("workspace_id", workspace.id)
    .eq("email", email)
    .is("accepted_at", null)
    .maybeSingle()
  if (existingError) return memberWriteError(existingError, "Não foi possível criar o convite.")
  if (existing && getInvitationStatus(existing) === "valid") return DUPLICATE_INVITATION

  const limitError = await memberLimitError(workspace)
  if (limitError) return { ok: false, error: limitError }

  // Convite novo: o token vem do default do banco (a coluna não tem grant de insert).
  // Convite expirado para o mesmo e-mail é renovado (novo token, papel e validade).
  const { data: invitation, error } = existing
    ? await supabase
        .from("invitations")
        .update({ role, token: newToken(), expires_at: invitationExpiry() })
        .eq("id", existing.id)
        .select("id, email, role, token, expires_at")
        .single()
    : await supabase
        .from("invitations")
        .insert({ workspace_id: workspace.id, email, role, expires_at: invitationExpiry() })
        .select("id, email, role, token, expires_at")
        .single()
  // 23505: outro admin convidou o mesmo e-mail entre a checagem e o insert (índice único).
  if (error?.code === "23505") return DUPLICATE_INVITATION
  if (error) return memberWriteError(error, "Não foi possível criar o convite.")

  const emailSent = await sendInvitationEmail(invitation, workspace, user)

  revalidateMembers(workspace.slug)
  return { ok: true, data: { id: invitation.id, emailSent } }
}

/** Gera um novo link (novo token e nova validade) e reenvia o e-mail do convite. */
export async function resendInvitation(
  workspaceSlug: string,
  invitationId: string,
): Promise<InvitationResult> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  const { workspace, user } = ctx

  const id = idSchema.safeParse(invitationId)
  if (!id.success || !isUuid(id.data)) return { ok: false, error: INVITATION_NOT_FOUND }

  const supabase = createClient()
  const { data: current, error: findError } = await supabase
    .from("invitations")
    .select("id, accepted_at, expires_at")
    .eq("workspace_id", workspace.id)
    .eq("id", id.data)
    .is("accepted_at", null)
    .maybeSingle()
  if (findError) return memberWriteError(findError, "Não foi possível reenviar o convite.")
  if (!current) return { ok: false, error: INVITATION_NOT_FOUND }

  // Um convite expirado volta a ocupar vaga ao ser renovado.
  if (getInvitationStatus(current) === "expired") {
    const limitError = await memberLimitError(workspace)
    if (limitError) return { ok: false, error: limitError }
  }

  const { data: invitation, error } = await supabase
    .from("invitations")
    .update({ token: newToken(), expires_at: invitationExpiry() })
    .eq("workspace_id", workspace.id)
    .eq("id", current.id)
    .is("accepted_at", null)
    .select("id, email, role, token, expires_at")
    .maybeSingle()
  if (error) return memberWriteError(error, "Não foi possível reenviar o convite.")
  if (!invitation) return { ok: false, error: INVITATION_NOT_FOUND }

  const emailSent = await sendInvitationEmail(invitation, workspace, user)

  revalidateMembers(workspace.slug)
  return { ok: true, data: { id: invitation.id, emailSent } }
}

export async function revokeInvitation(
  workspaceSlug: string,
  invitationId: string,
): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  const { workspace } = ctx

  const id = idSchema.safeParse(invitationId)
  if (!id.success || !isUuid(id.data)) return { ok: false, error: INVITATION_NOT_FOUND }

  const { data, error } = await createClient()
    .from("invitations")
    .delete()
    .eq("workspace_id", workspace.id)
    .eq("id", id.data)
    .is("accepted_at", null)
    .select("id")
    .maybeSingle()
  if (error) return memberWriteError(error, "Não foi possível cancelar o convite.")
  if (!data) return { ok: false, error: INVITATION_NOT_FOUND }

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
  if (!id.success || !isUuid(id.data)) return { ok: false, error: MEMBER_NOT_FOUND }
  if (!parsedRole.success) return { ok: false, error: "Papel inválido." }
  // Ninguém altera o próprio acesso; o trigger do banco ainda garante ao menos um admin.
  if (id.data === user.id) return { ok: false, error: SELF_CHANGE }

  const { data, error } = await createClient()
    .from("workspace_members")
    .update({ role: parsedRole.data })
    .eq("workspace_id", workspace.id)
    .eq("user_id", id.data)
    .select("user_id")
    .maybeSingle()
  if (error) return memberWriteError(error, "Não foi possível alterar o papel.")
  if (!data) return { ok: false, error: MEMBER_NOT_FOUND }

  revalidateMembers(workspace.slug)
  return { ok: true, data: undefined }
}

/**
 * Remove o membro. Leads e negócios dele neste workspace ficam sem responsável
 * (FK composta com `on delete set null`); as atividades continuam com a autoria.
 */
export async function removeMember(workspaceSlug: string, userId: string): Promise<ActionResult> {
  const ctx = await requireWorkspace(workspaceSlug, { admin: true })
  if (!ctx.ok) return ctx
  const { workspace, user } = ctx

  const id = idSchema.safeParse(userId)
  if (!id.success || !isUuid(id.data)) return { ok: false, error: MEMBER_NOT_FOUND }
  if (id.data === user.id) return { ok: false, error: SELF_CHANGE }

  const { data, error } = await createClient()
    .from("workspace_members")
    .delete()
    .eq("workspace_id", workspace.id)
    .eq("user_id", id.data)
    .select("user_id")
    .maybeSingle()
  if (error) return memberWriteError(error, "Não foi possível remover o membro.")
  if (!data) return { ok: false, error: MEMBER_NOT_FOUND }

  revalidateMembers(workspace.slug)
  return { ok: true, data: undefined }
}
