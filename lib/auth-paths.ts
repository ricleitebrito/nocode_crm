/** Monta um caminho de autenticação preservando `next` e `email` (ex.: fluxo de convite). */
export function authPath(base: string, params: { next?: string; email?: string } = {}): string {
  const search = new URLSearchParams()
  if (params.next) search.set("next", params.next)
  if (params.email) search.set("email", params.email)
  const query = search.toString()
  return query ? `${base}?${query}` : base
}
