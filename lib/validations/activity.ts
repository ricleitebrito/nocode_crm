import { z } from "zod"

import { ACTIVITY_TYPE_KEYS } from "@/lib/config/activities"
import { fromDateTimeLocalValue } from "@/lib/utils"

/** Folga para relógios levemente adiantados entre client e server. */
const FUTURE_TOLERANCE_MS = 5 * 60 * 1000
const MIN_DATE = new Date("2000-01-01T00:00:00-03:00")

/**
 * Formulário de atividade. `occurredAt` chega como `yyyy-MM-ddTHH:mm` no horário
 * de São Paulo (valor do `<input type="datetime-local">`); a action converte para ISO.
 */
export const activityFormSchema = z.object({
  type: z.enum(ACTIVITY_TYPE_KEYS, {
    errorMap: () => ({ message: "Selecione o tipo de atividade." }),
  }),
  description: z
    .string({ required_error: "Descreva a atividade." })
    .trim()
    .min(1, "Descreva a atividade.")
    .max(2000, "A descrição deve ter no máximo 2000 caracteres."),
  occurredAt: z
    .string({ required_error: "Informe a data e a hora." })
    .superRefine((value, ctx) => {
      const date = fromDateTimeLocalValue(value)
      if (Number.isNaN(date.getTime()) || date < MIN_DATE) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Informe uma data e hora válidas." })
      } else if (date.getTime() > Date.now() + FUTURE_TOLERANCE_MS) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "A data não pode estar no futuro.",
        })
      }
    }),
})

export type ActivityFormValues = z.infer<typeof activityFormSchema>
