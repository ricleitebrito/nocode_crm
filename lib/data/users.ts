import "server-only"

import { redirect } from "next/navigation"
import { cache } from "react"

import { createClient } from "@/lib/supabase/server"
import type { CurrentUser } from "@/types/domain"

/**
 * Usuário autenticado (sessão do Supabase Auth + perfil), ou `null` sem sessão.
 * Memoizado por requisição: layout e página compartilham a mesma leitura.
 */
export const getOptionalUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = createClient()
  const { data, error } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  if (error || !userId) return null

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, email")
    .eq("id", userId)
    .maybeSingle()
  if (!profile) return null

  return {
    ...profile,
    // Cadastro via link mágico não informa nome; usa o início do e-mail até o perfil ser editado.
    full_name: profile.full_name || profile.email.split("@")[0] || "Usuário",
  }
})

/** Usuário autenticado; sem sessão, redireciona para o login. */
export async function getCurrentUser(): Promise<CurrentUser> {
  const user = await getOptionalUser()
  if (!user) redirect("/login")
  return user
}
