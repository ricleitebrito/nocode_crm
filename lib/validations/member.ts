import { z } from "zod"

import type { MemberRole } from "@/types/domain"

export const MEMBER_ROLE_KEYS = ["admin", "member"] as const satisfies readonly MemberRole[]

export const memberRoleSchema = z.enum(MEMBER_ROLE_KEYS, {
  errorMap: () => ({ message: "Escolha um papel válido." }),
})

export const inviteMemberSchema = z.object({
  email: z
    .string({ required_error: "Informe o e-mail." })
    .trim()
    .min(1, "Informe o e-mail.")
    .max(254, "E-mail muito longo.")
    .email("Informe um e-mail válido.")
    .transform((email) => email.toLowerCase()),
  role: memberRoleSchema,
})

export type InviteMemberInput = z.input<typeof inviteMemberSchema>
