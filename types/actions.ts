/** Retorno padrão das Server Actions: sucesso com dados ou erro com mensagem em pt-BR. */
export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | {
      ok: false
      error: string
      /** Erros por campo, para exibir no formulário via `setError`. */
      fieldErrors?: Record<string, string>
    }
