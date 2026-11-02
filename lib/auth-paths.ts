/** Monta um caminho de autenticação preservando `next` e `email` (ex.: fluxo de convite). */
export function authPath(base: string, params: { next?: string; email?: string } = {}): string {
  const search = new URLSearchParams()
  if (params.next) search.set("next", params.next)
  if (params.email) search.set("email", params.email)
  const query = search.toString()
  return query ? `${base}?${query}` : base
}

/** Cookie com o slug do último workspace acessado (redirecionamento pós-login). */
export const LAST_WORKSPACE_COOKIE = "last_workspace"

/** Rotas acessíveis sem sessão. Todo o resto exige login (ver `middleware.ts`). */
const PUBLIC_PATHS = new Set(["/", "/login", "/signup", "/forgot-password", "/verify-email"])
const PUBLIC_PREFIXES = ["/auth/", "/invite/", "/opengraph-image"]

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.has(pathname) || PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))
}

/** URL de retorno dos e-mails do Supabase Auth (confirmação, link mágico, recuperação). */
export function authCallbackUrl(appUrl: string, next?: string): string {
  const url = new URL("/auth/callback", appUrl)
  if (next) url.searchParams.set("next", next)
  return url.toString()
}
