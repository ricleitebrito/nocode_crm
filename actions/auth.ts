"use server"

import type { AuthError } from "@supabase/supabase-js"
import { redirect } from "next/navigation"

import { authCallbackUrl } from "@/lib/auth-paths"
import { getPostLoginPath } from "@/lib/data/workspaces"
import { publicEnv } from "@/lib/env"
import { createClient } from "@/lib/supabase/server"
import {
  forgotPasswordSchema,
  loginSchema,
  magicLinkSchema,
  nextPathSchema,
  resetPasswordSchema,
  signupSchema,
} from "@/lib/validations/auth"
import { toFieldErrors } from "@/lib/validations/utils"
import type { ActionResult } from "@/types/actions"

const INVALID_INPUT = "Revise os campos destacados."
const GENERIC_ERROR = "Não foi possível concluir agora. Tente novamente em instantes."
const RATE_LIMIT_ERROR = "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo."

function safeNextPath(next: unknown): string | undefined {
  const parsed = nextPathSchema.safeParse(next)
  return parsed.success ? parsed.data : undefined
}

function verifyEmailPath(type: "signup" | "magic-link" | "recovery", email: string, next?: string) {
  const params = new URLSearchParams({ type, email })
  if (next) params.set("next", next)
  return `/verify-email?${params.toString()}`
}

function isRateLimited(error: AuthError): boolean {
  return error.status === 429 || error.code === "over_email_send_rate_limit"
}

export async function signIn(
  input: unknown,
  next?: string,
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = loginSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: INVALID_INPUT, fieldErrors: toFieldErrors(parsed.error) }
  }

  const supabase = createClient()
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data)

  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        ok: false,
        error: "Confirme seu e-mail antes de entrar. Procure o link na sua caixa de entrada.",
      }
    }
    if (isRateLimited(error)) return { ok: false, error: RATE_LIMIT_ERROR }
    if (error.code === "invalid_credentials") {
      return {
        ok: false,
        error: "E-mail ou senha incorretos.",
        fieldErrors: { password: "E-mail ou senha incorretos." },
      }
    }
    return { ok: false, error: GENERIC_ERROR }
  }

  const redirectTo = safeNextPath(next) ?? (await getPostLoginPath(data.user.id, supabase))
  return { ok: true, data: { redirectTo } }
}

export async function sendMagicLink(
  input: unknown,
  next?: string,
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = magicLinkSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: INVALID_INPUT, fieldErrors: toFieldErrors(parsed.error) }
  }

  const nextPath = safeNextPath(next)
  const { error } = await createClient().auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      // Link mágico só entra em contas existentes; o cadastro é pela tela de signup.
      shouldCreateUser: false,
      emailRedirectTo: authCallbackUrl(publicEnv.NEXT_PUBLIC_APP_URL, nextPath),
    },
  })

  // Conta inexistente responde igual a uma existente, para não revelar e-mails cadastrados.
  if (error && isRateLimited(error)) return { ok: false, error: RATE_LIMIT_ERROR }

  return {
    ok: true,
    data: { redirectTo: verifyEmailPath("magic-link", parsed.data.email, nextPath) },
  }
}

export async function signUp(
  input: unknown,
  next?: string,
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = signupSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: INVALID_INPUT, fieldErrors: toFieldErrors(parsed.error) }
  }

  const { fullName, email, password } = parsed.data
  const nextPath = safeNextPath(next)
  const { data, error } = await createClient().auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: authCallbackUrl(publicEnv.NEXT_PUBLIC_APP_URL, nextPath ?? "/onboarding"),
    },
  })

  const emailTaken = {
    ok: false as const,
    error: "Já existe uma conta com este e-mail.",
    fieldErrors: { email: "Já existe uma conta com este e-mail. Entre ou recupere sua senha." },
  }

  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") return emailTaken
    if (error.code === "weak_password") {
      return {
        ok: false,
        error: INVALID_INPUT,
        fieldErrors: { password: "Senha muito fraca ou já exposta em vazamentos. Escolha outra." },
      }
    }
    if (error.code === "email_address_invalid") {
      return {
        ok: false,
        error: INVALID_INPUT,
        fieldErrors: { email: "Este e-mail não pode ser usado. Informe um endereço válido." },
      }
    }
    if (isRateLimited(error)) return { ok: false, error: RATE_LIMIT_ERROR }
    return { ok: false, error: GENERIC_ERROR }
  }

  // Com confirmação de e-mail ativa, um e-mail já cadastrado volta sem identidades.
  if (data.user && data.user.identities?.length === 0) return emailTaken

  // Confirmação de e-mail desativada no projeto: a sessão já vem criada.
  if (data.session) return { ok: true, data: { redirectTo: nextPath ?? "/onboarding" } }

  return { ok: true, data: { redirectTo: verifyEmailPath("signup", email, nextPath) } }
}

export async function requestPasswordReset(
  input: unknown,
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = forgotPasswordSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: INVALID_INPUT, fieldErrors: toFieldErrors(parsed.error) }
  }

  const { error } = await createClient().auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: authCallbackUrl(publicEnv.NEXT_PUBLIC_APP_URL, "/reset-password"),
  })
  if (error && isRateLimited(error)) return { ok: false, error: RATE_LIMIT_ERROR }

  // Resposta idêntica exista ou não a conta, para não revelar e-mails cadastrados.
  return { ok: true, data: { redirectTo: verifyEmailPath("recovery", parsed.data.email) } }
}

/** Define a nova senha (sessão criada pelo link de recuperação) e encerra a sessão. */
export async function resetPassword(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: INVALID_INPUT, fieldErrors: toFieldErrors(parsed.error) }
  }

  const supabase = createClient()
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password })

  if (error) {
    if (error.code === "same_password") {
      return {
        ok: false,
        error: INVALID_INPUT,
        fieldErrors: { password: "A nova senha deve ser diferente da atual." },
      }
    }
    if (error.code === "weak_password") {
      return {
        ok: false,
        error: INVALID_INPUT,
        fieldErrors: { password: "Senha muito fraca ou já exposta em vazamentos. Escolha outra." },
      }
    }
    if (error.code === "session_not_found" || error.status === 401) {
      return {
        ok: false,
        error: "O link de recuperação expirou. Solicite um novo em “Esqueceu a senha?”.",
      }
    }
    return { ok: false, error: GENERIC_ERROR }
  }

  await supabase.auth.signOut()
  return { ok: true, data: undefined }
}

/** Encerra a sessão e leva ao login (ou a outro caminho interno, ex.: trocar de conta no convite). */
export async function signOut(redirectTo?: string): Promise<never> {
  await createClient().auth.signOut()
  redirect(safeNextPath(redirectTo) ?? "/login")
}
