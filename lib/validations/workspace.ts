import { z } from "zod"

export const WORKSPACE_SLUG_MAX_LENGTH = 48

/** Slugs que colidem com rotas de primeiro nível do app. */
export const RESERVED_WORKSPACE_SLUGS = [
  "api",
  "app",
  "auth",
  "dashboard",
  "forgot-password",
  "invite",
  "login",
  "logout",
  "onboarding",
  "reset-password",
  "settings",
  "signup",
  "verify-email",
] as const

/** Gera um slug de URL a partir do nome (ex.: "Ação & Cia" → "acao-cia"). */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, WORKSPACE_SLUG_MAX_LENGTH)
    .replace(/-+$/g, "")
}

export const workspaceSlugSchema = z
  .string({ required_error: "Informe o endereço do workspace." })
  .trim()
  .min(3, "O endereço deve ter pelo menos 3 caracteres.")
  .max(
    WORKSPACE_SLUG_MAX_LENGTH,
    `O endereço deve ter no máximo ${WORKSPACE_SLUG_MAX_LENGTH} caracteres.`,
  )
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use apenas letras minúsculas, números e hífens (sem hífen no início ou no fim).",
  )
  .refine(
    (slug) => !(RESERVED_WORKSPACE_SLUGS as readonly string[]).includes(slug),
    "Este endereço é reservado. Escolha outro.",
  )

export const createWorkspaceSchema = z.object({
  name: z
    .string({ required_error: "Informe o nome do workspace." })
    .trim()
    .min(2, "O nome deve ter pelo menos 2 caracteres.")
    .max(60, "O nome deve ter no máximo 60 caracteres."),
  slug: workspaceSlugSchema,
})

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>

/** Edição em Configurações: mesmas regras da criação. */
export const updateWorkspaceSchema = createWorkspaceSchema

export type UpdateWorkspaceInput = CreateWorkspaceInput
