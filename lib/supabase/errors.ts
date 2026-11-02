import "server-only"

import type { PostgrestError } from "@supabase/supabase-js"

/**
 * Traduz erros do Postgres/PostgREST em mensagens pt-BR para o usuário.
 * `fallback` cobre o que não tem tradução específica (o erro original vai para o log).
 * Códigos: https://www.postgresql.org/docs/current/errcodes-appendix.html
 */
export function translateDbError(error: PostgrestError, fallback: string): string {
  switch (error.code) {
    case "23505": // unique_violation
      return "Já existe um registro com esses dados."
    case "23503": // foreign_key_violation
      return "Um dos registros relacionados não existe mais ou não pertence a este workspace. Recarregue a página e tente novamente."
    case "23514": // check_violation
    case "22001": // string_data_right_truncation
      return "Algum campo excede o tamanho permitido. Revise os dados e tente novamente."
    case "23502": // not_null_violation
      return "Preencha os campos obrigatórios."
    case "22P02": // invalid_text_representation (ex.: uuid ou enum inválido)
      return "Dados inválidos. Recarregue a página e tente novamente."
    case "42501": // insufficient_privilege (RLS)
      return "Você não tem permissão para fazer isso neste workspace."
    case "PGRST301": // JWT expirado/inválido
      return "Sua sessão expirou. Entre novamente."
    default:
      console.error("[supabase]", error.code, error.message)
      return fallback
  }
}

/** UUID no formato do Postgres; ids fora disso nunca existem no banco (evita erro 22P02). */
export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
}
