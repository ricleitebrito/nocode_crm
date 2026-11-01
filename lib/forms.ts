import type { FieldValues, Path, UseFormReturn } from "react-hook-form"
import { toast } from "sonner"

import type { ActionResult } from "@/types/actions"

export const NETWORK_ERROR_MESSAGE =
  "Não foi possível concluir a ação. Verifique sua conexão e tente novamente."

/**
 * Aplica no formulário o erro retornado por uma Server Action:
 * mensagens por campo via `setError` e um toast com o erro geral.
 */
export function applyActionError<T extends FieldValues>(
  form: UseFormReturn<T>,
  result: Extract<ActionResult<unknown>, { ok: false }>,
) {
  const entries = Object.entries(result.fieldErrors ?? {})
  entries.forEach(([field, message], index) => {
    form.setError(field as Path<T>, { type: "server", message }, { shouldFocus: index === 0 })
  })
  toast.error(result.error)
}
