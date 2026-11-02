/*
 * Tipos de domínio derivados do schema do banco (`types/database.ts`, gerado).
 * Chaves em snake_case, valores monetários em centavos, datas em ISO 8601.
 * Onde o domínio expõe só parte das colunas, usamos `Pick` — as queries
 * selecionam exatamente esses campos.
 */
import type { Enums, Tables } from "@/types/database"

export type MemberRole = Enums<"member_role">

export type SubscriptionStatus = Enums<"subscription_status">

export type Workspace = Pick<
  Tables<"workspaces">,
  | "id"
  | "name"
  | "slug"
  | "plan"
  | "stripe_customer_id"
  | "stripe_subscription_id"
  | "subscription_status"
  | "created_at"
>

export type Profile = Pick<Tables<"profiles">, "id" | "full_name" | "avatar_url">

/** Usuário autenticado: perfil + e-mail (vem de `auth.users`). */
export type CurrentUser = Profile & {
  email: string
}

export type WorkspaceMember = Tables<"workspace_members">

export type Invitation = Pick<
  Tables<"invitations">,
  "id" | "workspace_id" | "email" | "role" | "token" | "expires_at" | "accepted_at" | "created_at"
>

/** Situação de um convite, derivada de `expires_at` e `accepted_at`. */
export type InvitationStatus = "valid" | "expired" | "accepted"

/** Convite com o workspace de destino, para a tela de aceite. */
export type InvitationDetails = Invitation & {
  status: InvitationStatus
  workspace: Pick<Workspace, "id" | "name" | "slug">
}

/** Membro do workspace com perfil (para selects de responsável e telas de time). */
export type MemberWithProfile = Profile & {
  role: MemberRole
}

/** Membro com e-mail (de `auth.users`) e data de entrada, para a tela de membros. */
export type WorkspaceMemberDetails = MemberWithProfile & {
  email: string
  joined_at: string
}

/** Convite ainda não aceito (válido ou expirado), para a lista de convites pendentes. */
export type PendingInvitation = Invitation & {
  status: Exclude<InvitationStatus, "accepted">
}

/** Uso atual do workspace, comparado aos limites do plano. */
export type WorkspaceUsage = {
  members: number
  /** Convites válidos ainda não aceitos (reservam vaga de colaborador). */
  pendingInvitations: number
  leads: number
}

/** Workspace com o papel do usuário atual nele. */
export type WorkspaceWithRole = Workspace & {
  role: MemberRole
}

/** Ciclo de qualificação do lead (o PRD não define a lista; ver `lib/config/lead-status.ts`). */
export type LeadStatus = Enums<"lead_status">

/** `search_text` é coluna gerada só para busca no banco; não sai nas queries. */
export type Lead = Omit<Tables<"leads">, "search_text">

/** Lead com o perfil do responsável, para listagem e detalhe. */
export type LeadWithOwner = Lead & {
  owner: Profile | null
}

/** Prazo (`due_date`) como dia civil `yyyy-MM-dd` (coluna `date` no Postgres). */
export type Deal = Tables<"deals">

/** Resumo do lead exibido no card do negócio e nos selects. */
export type LeadSummary = Pick<Lead, "id" | "name" | "company">

/** Negócio com lead e responsável, para o Kanban. */
export type DealWithRelations = Deal & {
  lead: LeadSummary | null
  owner: Profile | null
}

export type ActivityType = Enums<"activity_type">

/** `author_id` é `null` se o autor deixou o sistema (a atividade fica no histórico). */
export type Activity = Tables<"activities">

/** Atividade com o perfil do autor, para a timeline (`null` se o autor saiu do sistema). */
export type ActivityWithAuthor = Activity & {
  author: Profile | null
}
