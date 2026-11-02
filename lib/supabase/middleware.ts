import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

import { isPublicPath, LAST_WORKSPACE_COOKIE } from "@/lib/auth-paths"
import { publicEnv } from "@/lib/env"
import { RESERVED_WORKSPACE_SLUGS } from "@/lib/validations/workspace"
import type { Database } from "@/types/database"

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365

/**
 * Renova a sessão do Supabase a cada requisição, protege a área autenticada
 * (redireciona para o login preservando `next`) e lembra o último workspace acessado.
 * A checagem de membro do workspace fica no layout `(app)/[workspaceSlug]` (+ RLS).
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // Não coloque código entre createServerClient e getClaims(): é aqui que o token é renovado.
  const { data } = await supabase.auth.getClaims()
  const isAuthenticated = Boolean(data?.claims?.sub)

  const { pathname, search } = request.nextUrl

  // Se o redirect do e-mail não estiver na allowlist do Supabase, ele cai na Site URL
  // (`/?code=...`): encaminha para o callback para concluir o login mesmo assim.
  if (pathname === "/" && request.nextUrl.searchParams.has("code")) {
    const callbackUrl = request.nextUrl.clone()
    callbackUrl.pathname = "/auth/callback"
    return NextResponse.redirect(callbackUrl)
  }

  if (!isAuthenticated && !isPublicPath(pathname)) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = "/login"
    loginUrl.search = ""
    loginUrl.searchParams.set("next", `${pathname}${search}`)
    const redirect = NextResponse.redirect(loginUrl)
    // Preserva cookies de sessão eventualmente limpos/renovados pelo Supabase.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
    return redirect
  }

  const firstSegment = pathname.split("/")[1]
  if (
    isAuthenticated &&
    firstSegment &&
    !isPublicPath(pathname) &&
    !(RESERVED_WORKSPACE_SLUGS as readonly string[]).includes(firstSegment) &&
    request.cookies.get(LAST_WORKSPACE_COOKIE)?.value !== firstSegment
  ) {
    response.cookies.set(LAST_WORKSPACE_COOKIE, firstSegment, {
      path: "/",
      maxAge: ONE_YEAR_SECONDS,
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    })
  }

  return response
}
