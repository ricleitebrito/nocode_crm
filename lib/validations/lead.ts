import { z } from "zod"

import { LEAD_STATUS_KEYS } from "@/lib/config/lead-status"

const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `${label} deve ter no máximo ${max} caracteres.`)

/** Telefone brasileiro: 10 ou 11 dígitos (com DDD), opcionalmente com +55. */
const phoneSchema = z
  .string()
  .trim()
  .refine((value) => {
    if (!value) return true
    if (!/^[\d\s()+.-]+$/.test(value)) return false
    const digits = value.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "")
    return digits.length === 10 || digits.length === 11
  }, "Informe um telefone com DDD, ex.: (11) 98765-4321.")

/**
 * Formulário de lead. Campos opcionais chegam como string vazia (o que o input
 * produz); a action converte vazio em `null` antes de gravar.
 */
export const leadFormSchema = z.object({
  name: z
    .string({ required_error: "Informe o nome do lead." })
    .trim()
    .min(2, "Informe o nome do lead.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  email: z
    .string()
    .trim()
    .max(254, "O e-mail deve ter no máximo 254 caracteres.")
    .refine((value) => !value || z.string().email().safeParse(value).success, {
      message: "Informe um e-mail válido.",
    }),
  phone: phoneSchema,
  company: optionalText(120, "A empresa"),
  jobTitle: optionalText(120, "O cargo"),
  status: z.enum(LEAD_STATUS_KEYS, {
    errorMap: () => ({ message: "Selecione um status." }),
  }),
  ownerId: z.string().min(1).nullable(),
})

export type LeadFormValues = z.infer<typeof leadFormSchema>

export const LEADS_PAGE_SIZE = 10

const dateKey = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime()))

/** Filtros da listagem lidos da URL. Valores inválidos são ignorados, nunca quebram a página. */
export const leadFiltersSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  status: z.enum(LEAD_STATUS_KEYS).optional().catch(undefined),
  /** Id do responsável ou `none` para leads sem responsável. */
  owner: z.string().trim().min(1).max(100).optional().catch(undefined),
  from: dateKey.optional().catch(undefined),
  to: dateKey.optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).optional().catch(undefined),
})

export type LeadFilters = z.infer<typeof leadFiltersSchema>

/** Valor de `owner` que filtra leads sem responsável. */
export const NO_OWNER_FILTER = "none"
