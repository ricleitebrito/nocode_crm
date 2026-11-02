import "server-only"

import type { PostgrestError } from "@supabase/supabase-js"

type PageResult<T> = { data: T[] | null; error: PostgrestError | null; count: number | null }

/**
 * Lê todas as linhas de uma consulta em páginas. O PostgREST corta cada resposta em
 * `max_rows` (1000 por padrão no Supabase) sem avisar; aqui a contagem exata da 1ª
 * página diz quantas linhas faltam, então funciona com qualquer `max_rows`.
 *
 * `page(from, to)` deve montar a consulta com `{ count: "exact" }`, uma ordenação
 * estável (com desempate por `id`) e `.range(from, to)`.
 */
export async function fetchAll<T>(
  page: (from: number, to: number) => PromiseLike<PageResult<T>>,
  pageSize = 1000,
): Promise<T[]> {
  const rows: T[] = []
  let total = Infinity
  while (rows.length < total) {
    const { data, error, count } = await page(rows.length, rows.length + pageSize - 1)
    if (error) throw error
    if (count !== null) total = count
    if (!data || data.length === 0) break
    rows.push(...data)
  }
  return rows
}
