import { z } from "zod"

import { pipelineStages, type PipelineStageKey } from "@/lib/config/pipeline"
import { parseCurrencyToCents } from "@/lib/utils"

/** Teto do valor de um negócio: R$ 100 milhões (cabe com folga em `integer` de centavos). */
export const MAX_DEAL_VALUE_CENTS = 10_000_000_000

export const PIPELINE_STAGE_KEYS = pipelineStages.map((s) => s.key) as [
  PipelineStageKey,
  ...PipelineStageKey[],
]

const stageSchema = z.enum(PIPELINE_STAGE_KEYS, {
  errorMap: () => ({ message: "Selecione uma etapa." }),
})

/**
 * Formulário de negócio. `value` chega como texto em reais ("1.234,56") e
 * `dueDate` como `yyyy-MM-dd` ou vazio; a action converte antes de gravar.
 */
export const dealFormSchema = z.object({
  title: z
    .string({ required_error: "Informe o título do negócio." })
    .trim()
    .min(2, "Informe o título do negócio.")
    .max(120, "O título deve ter no máximo 120 caracteres."),
  value: z
    .string()
    .trim()
    .refine(
      (v) => !v || parseCurrencyToCents(v) !== null,
      "Informe um valor válido, ex.: 1.500,00.",
    )
    .refine(
      (v) => !v || (parseCurrencyToCents(v) ?? 0) <= MAX_DEAL_VALUE_CENTS,
      "O valor deve ser de no máximo R$ 100.000.000,00.",
    ),
  leadId: z.string({ required_error: "Selecione o lead." }).min(1, "Selecione o lead.").max(200),
  stage: stageSchema,
  ownerId: z.string().min(1).max(200).nullable(),
  dueDate: z
    .string()
    .refine(
      (v) => !v || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`))),
      "Informe uma data válida.",
    ),
})

export type DealFormValues = z.infer<typeof dealFormSchema>

/** Movimento no Kanban: etapa de destino e o negócio que fica logo abaixo (`null` = fim da coluna). */
export const moveDealSchema = z.object({
  dealId: z.string().trim().min(1).max(200),
  stage: stageSchema,
  beforeDealId: z.string().trim().min(1).max(200).nullable(),
})

export type MoveDealInput = z.infer<typeof moveDealSchema>

/** Filtros do pipeline lidos da URL. Inválido vira `undefined`. */
export const dealFiltersSchema = z.object({
  owner: z.string().trim().min(1).max(100).optional().catch(undefined),
})
