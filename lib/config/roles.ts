import type { MemberRole } from "@/types/domain"

export const roleLabels: Record<MemberRole, string> = {
  admin: "Administrador",
  member: "Membro",
}

export const roleDescriptions: Record<MemberRole, string> = {
  admin: "Gerencia membros, convites e o plano do workspace.",
  member: "Cadastra leads, move negócios e registra atividades.",
}

/** Validade de um convite, em dias. */
export const INVITATION_TTL_DAYS = 7
