import type { EmailOtpType } from "@supabase/supabase-js"
import { NextResponse, type NextRequest } from "next/server"

import { getPostLoginPath } from "@/lib/data/workspaces"
import { createClient } from "@/lib/supabase/server"
import { nextPathSchema } from "@/lib/validations/auth"

const OTP_TYPES: readonly EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]

/**
 * Retorno dos links enviados pelo Supabase Auth (confirmação de cadastro, link mágico,
 * recuperação de senha). Aceita o fluxo PKCE (`?code=`) e o de token (`?token_hash=&type=`).
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const parsedNext = nextPathSchema.safeParse(searchParams.get("next") ?? undefined)
  const next = parsedNext.success ? parsedNext.data : undefined

  const code = searchParams.get("code")
  const tokenHash = searchParams.get("token_hash")
  const type = searchParams.get("type") as EmailOtpType | null

  const supabase = createClient()
  let userId: string | undefined
  // O `code` PKCE só é emitido depois que o Supabase validou o link (e-mail já confirmado).
  // Sem o cookie `code-verifier` (link aberto em outro navegador/dispositivo) a sessão não
  // pode ser criada aqui, mas a confirmação valeu: orientamos a entrar com a senha.
  let otherBrowser = false

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    userId = data.user?.id
    otherBrowser = error?.code === "pkce_code_verifier_not_found"
  } else if (tokenHash && type && OTP_TYPES.includes(type)) {
    const { data } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
    userId = data.user?.id
  }

  if (!userId) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("error", otherBrowser ? "other-browser" : "link")
    if (next) loginUrl.searchParams.set("next", next)
    return NextResponse.redirect(loginUrl)
  }

  const destination = next ?? (await getPostLoginPath(userId, supabase))
  return NextResponse.redirect(new URL(destination, request.url))
}
