/*
 * Tipos de domínio no formato do modelo de dados (CLAUDE.md §4):
 * chaves em snake_case, valores monetários em centavos, datas em ISO 8601.
 * Na Fase 2 passam a derivar de `types/database.ts`.
 */
import type { PlanId } from "@/lib/config/plans"
import type { PipelineStageKey } from "@/lib/config/pipeline"

export type MemberRole = "admin" | "member"

export type SubscriptionStatus =
  "active" | "trialing" | "past_due" | "canceled" | "incomplete" | "unpaid"

export type Workspace = {
  id: string
  name: string
  slug: string
  plan: PlanId
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  subscription_status: SubscriptionStatus | null
  created_at: string
}

export type Profile = {
  id: string
  full_name: string
  avatar_url: string | null
}

/** Usuário autenticado: perfil + e-mail (vem de `auth.users`). */
export type CurrentUser = Profile & {
  email: string
}

export type WorkspaceMember = {
  workspace_id: string
  user_id: string
  role: MemberRole
  created_at: string
}

export type Invitation = {
  id: string
  workspace_id: string
  email: string
  role: MemberRole
  token: string
  expires_at: string
  accepted_at: string | null
  created_at: string
}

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
export type LeadStatus = "new" | "contacted" | "qualified" | "unqualified" | "customer"

export type Lead = {
  id: string
  workspace_id: string
  name: string
  email: string | null
  phone: string | null
  company: string | null
  job_title: string | null
  status: LeadStatus
  owner_id: string | null
  created_at: string
  updated_at: string
}

/** Lead com o perfil do responsável, para listagem e detalhe. */
export type LeadWithOwner = Lead & {
  owner: Profile | null
}

export type Deal = {
  id: string
  workspace_id: string
  lead_id: string
  title: string
  value_cents: number
  stage: PipelineStageKey
  position: number
  owner_id: string | null
  /** Prazo como dia civil `yyyy-MM-dd` (coluna `date` no Postgres). */
  due_date: string | null
  created_at: string
  updated_at: string
}

/** Resumo do lead exibido no card do negócio e nos selects. */
export type LeadSummary = Pick<Lead, "id" | "name" | "company">

/** Negócio com lead e responsável, para o Kanban. */
export type DealWithRelations = Deal & {
  lead: LeadSummary | null
  owner: Profile | null
}

export type ActivityType = "call" | "email" | "meeting" | "note"

export type Activity = {
  id: string
  workspace_id: string
  lead_id: string
  author_id: string
  type: ActivityType
  description: string
  occurred_at: string
  created_at: string
}

/** Atividade com o perfil do autor, para a timeline (`null` se o autor saiu do sistema). */
export type ActivityWithAuthor = Activity & {
  author: Profile | null
}
