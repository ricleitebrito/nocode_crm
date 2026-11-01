"use server"

import { getCurrentUser } from "@/lib/data/users"
import { getPostLoginPath } from "@/lib/data/workspaces"
import { simulateLatency } from "@/lib/mocks/latency"
import { mockCurrentUser } from "@/lib/mocks/users"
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

/*
 * Fase 1: autenticação simulada — nada é persistido e qualquer credencial válida
 * (pelo schema) é aceita. Na Fase 2 (M11) o corpo destas funções passa a usar o
 * Supabase Auth; as assinaturas permanecem.
 */

const INVALID_INPUT = "Revise os campos destacados."

function safeNextPath(next: unknown): string | undefined {
  const parsed = nextPathSchema.safeParse(next)
  return parsed.success ? parsed.data : undefined
}

function verifyEmailPath(type: "signup" | "magic-link" | "recovery", email: string, next?: string) {
  const params = new URLSearchParams({ type, email })
  if (next) params.set("next", next)
  return `/verify-email?${params.toString()}`
}

export async function signIn(
  input: unknown,
  next?: string,
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = loginSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: INVALID_INPUT, fieldErrors: toFieldErrors(parsed.error) }
  }

  await simulateLatency()
  const user = await getCurrentUser()
  const redirectTo = safeNextPath(next) ?? (await getPostLoginPath(user.id))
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

  await simulateLatency()
  return {
    ok: true,
    data: { redirectTo: verifyEmailPath("magic-link", parsed.data.email, safeNextPath(next)) },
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

  await simulateLatency()
  // Simula a regra de e-mail único do Supabase Auth com o usuário mockado.
  if (parsed.data.email === mockCurrentUser.email) {
    return {
      ok: false,
      error: "Já existe uma conta com este e-mail.",
      fieldErrors: { email: "Já existe uma conta com este e-mail. Entre ou recupere sua senha." },
    }
  }

  return {
    ok: true,
    data: { redirectTo: verifyEmailPath("signup", parsed.data.email, safeNextPath(next)) },
  }
}

export async function requestPasswordReset(
  input: unknown,
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = forgotPasswordSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: INVALID_INPUT, fieldErrors: toFieldErrors(parsed.error) }
  }

  await simulateLatency()
  // Resposta idêntica exista ou não a conta, para não revelar e-mails cadastrados.
  return { ok: true, data: { redirectTo: verifyEmailPath("recovery", parsed.data.email) } }
}

export async function resetPassword(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: INVALID_INPUT, fieldErrors: toFieldErrors(parsed.error) }
  }

  await simulateLatency()
  return { ok: true, data: undefined }
}
