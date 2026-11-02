import { z } from "zod"

/*
 * Variáveis públicas (NEXT_PUBLIC_*), seguras para o browser.
 * O Next só embute no bundle do client referências literais a `process.env.NEXT_PUBLIC_X`,
 * por isso cada variável é lida explicitamente abaixo.
 * Variáveis secretas ficam em `lib/env.server.ts`.
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
})

const parsed = publicEnvSchema.safeParse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || undefined,
})

if (!parsed.success) {
  const missing = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ")
  throw new Error(
    `Variáveis de ambiente públicas inválidas ou ausentes: ${missing}. Confira o .env.local (modelo em .env.example).`,
  )
}

export const publicEnv = parsed.data
