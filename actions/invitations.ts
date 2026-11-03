"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { getInvitationByToken } from "@/lib/data/invitations"
import { getCurrentUser } from "@/lib/data/users"
import { createAdminClient } from "@/lib/supabase/admin"
import type { ActionResult } from "@/types/actions"

const tokenSchema = z.string().trim().min(1).max(200)
const GENERIC_ERROR = "Não foi possível aceitar o convite. Tente novamente."

/**
 * Aceita um convite válido: adiciona o usuário logado ao workspace e marca `accepted_at`.
 *
 * Roda com a service role (o convidado ainda não é membro, então o RLS não o deixa
 * ver o convite nem entrar no workspace). Por isso todas as regras ficam aqui:
 * token existente, não expirado, ainda não usado e enviado para o e-mail da sessão.
 */
export async function acceptInvitation(token: unknown): Promise<ActionResult<{ slug: string }>> {
  const parsed = tokenSchema.safeParse(token)
  if (!parsed.success) return { ok: false, error: "Convite inválido." }

  const user = await getCurrentUser()
  const invitation = await getInvitationByToken(parsed.data)
  if (!invitation) return { ok: false, error: "Convite não encontrado." }
  if (invitation.status === "expired") {
    return { ok: false, error: "Este convite expirou. Peça um novo ao administrador." }
  }
  if (invitation.status === "accepted") {
    return { ok: false, error: "Este convite já foi aceito." }
  }
  // `profiles.email` espelha `auth.users.email` (trigger), que o usuário não edita pela API.
  if (invitation.email !== user.email.toLowerCase()) {
    return { ok: false, error: `Este convite foi enviado para ${invitation.email}.` }
  }

  const admin = createAdminClient()

  // 1) Reivindica o convite: só uma requisição consegue marcar `accepted_at`.
  const now = new Date().toISOString()
  const { data: claimed, error: claimError } = await admin
    .from("invitations")
    .update({ accepted_at: now })
    .eq("id", invitation.id)
    .is("accepted_at", null)
    .gt("expires_at", now)
    .select("id")
    .maybeSingle()
  if (claimError) {
    console.error("[invitations] claim", claimError)
    return { ok: false, error: GENERIC_ERROR }
  }
  if (!claimed) return { ok: false, error: "Este convite já foi aceito ou expirou." }

  // 2) Entra no workspace (se já for membro, mantém o papel atual).
  const { error: memberError } = await admin
    .from("workspace_members")
    .upsert(
      { workspace_id: invitation.workspace_id, user_id: user.id, role: invitation.role },
      { onConflict: "workspace_id,user_id", ignoreDuplicates: true },
    )
  if (memberError) {
    console.error("[invitations] member", memberError)
    // Devolve o convite para que possa ser usado de novo.
    await admin.from("invitations").update({ accepted_at: null }).eq("id", invitation.id)
    return { ok: false, error: GENERIC_ERROR }
  }

  revalidatePath("/", "layout")
  return { ok: true, data: { slug: invitation.workspace.slug } }
}
