import "server-only"

import { z } from "zod"

/*
 * Variáveis secretas: só podem ser importadas em código server-side
 * (o `server-only` quebra o build se este módulo chegar a um Client Component).
 * Validadas sob demanda, para que integrações ainda não configuradas
 * (Stripe, Resend) não impeçam o restante do app de subir.
 */
const serverEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
})

type ServerEnv = z.infer<typeof serverEnvSchema>

export function getServerEnv<K extends keyof ServerEnv>(key: K): ServerEnv[K] {
  const result = serverEnvSchema.shape[key].safeParse(process.env[key])
  if (!result.success) {
    throw new Error(
      `Variável de ambiente ${key} ausente ou inválida. Confira o .env.local (modelo em .env.example).`,
    )
  }
  return result.data
}
