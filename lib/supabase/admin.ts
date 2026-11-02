import "server-only"

import { createClient } from "@supabase/supabase-js"

import { publicEnv } from "@/lib/env"
import { getServerEnv } from "@/lib/env.server"
import type { Database } from "@/types/database"

/**
 * Client com a service role: **ignora RLS**.
 * Uso restrito a fluxos sem sessão de usuário (webhook do Stripe, aceite de convite).
 * Nunca use para atender requisições comuns de usuários.
 */
export function createAdminClient() {
  return createClient<Database>(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    getServerEnv("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
  )
}
