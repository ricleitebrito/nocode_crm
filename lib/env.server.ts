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
  RESEND_API_KEY: z.string().startsWith("re_"),
  /**
   * Remetente dos e-mails. O padrão é o domínio de testes do Resend, que só entrega
   * para o e-mail do dono da conta; em produção use um domínio verificado.
   */
  RESEND_FROM_EMAIL: z.string().min(3).default("NoCode CRM <onboarding@resend.dev>"),
})

type ServerEnv = z.infer<typeof serverEnvSchema>

export function getServerEnv<K extends keyof ServerEnv>(key: K): ServerEnv[K] {
  // Vazio no .env conta como ausente (vale o default, quando houver).
  const result = serverEnvSchema.shape[key].safeParse(process.env[key] || undefined)
  if (!result.success) {
    throw new Error(
      `Variável de ambiente ${key} ausente ou inválida. Confira o .env.local (modelo em .env.example).`,
    )
  }
  return result.data
}
