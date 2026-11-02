import { ArrowLeft, MailCheck } from "lucide-react"
import type { Metadata } from "next"
import { z } from "zod"

import { AuthCard } from "@/components/auth/auth-card"
import { AuthLink } from "@/components/auth/auth-link"
import { authPath } from "@/lib/auth-paths"
import {
  firstParam,
  parseEmailParam,
  parseNextParam,
  type SearchParams,
} from "@/lib/validations/search-params"

export const metadata: Metadata = { title: "Verifique seu e-mail" }

const typeSchema = z.enum(["signup", "magic-link", "recovery"]).catch("signup")
type VerifyType = z.infer<typeof typeSchema>

const copy: Record<
  VerifyType,
  { title: string; description: (email: React.ReactNode) => React.ReactNode }
> = {
  signup: {
    title: "Confirme seu e-mail",
    description: (email) => (
      <>Enviamos um link de confirmação para {email}. Clique nele para ativar sua conta.</>
    ),
  },
  "magic-link": {
    title: "Verifique seu e-mail",
    description: (email) => (
      <>
        Enviamos um link de acesso para {email}. Ele é válido por 1 hora e pode ser usado uma vez.
      </>
    ),
  },
  recovery: {
    title: "Verifique seu e-mail",
    description: (email) => (
      <>Se existir uma conta para {email}, você receberá um link para criar uma nova senha.</>
    ),
  },
}

export default function VerifyEmailPage({ searchParams }: { searchParams: SearchParams }) {
  const type = typeSchema.parse(firstParam(searchParams.type))
  const email = parseEmailParam(searchParams.email)
  const next = parseNextParam(searchParams.next)
  const { title, description } = copy[type]

  const emailNode = email ? (
    <strong className="font-medium text-foreground">{email}</strong>
  ) : (
    "o seu e-mail"
  )
  const retryHref =
    type === "recovery"
      ? "/forgot-password"
      : authPath(type === "signup" ? "/signup" : "/login", { next, email })

  return (
    <AuthCard
      icon={MailCheck}
      title={title}
      description={description(emailNode)}
      footer={
        <AuthLink href="/login" className="inline-flex items-center gap-1">
          <ArrowLeft className="size-4" aria-hidden />
          Voltar para o login
        </AuthLink>
      }
    >
      <p className="text-center text-sm text-muted-foreground">
        Não recebeu? Confira a caixa de spam ou{" "}
        <AuthLink href={retryHref}>tente novamente</AuthLink>.
      </p>
    </AuthCard>
  )
}
