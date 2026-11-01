import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/auth-card"
import { AuthLink } from "@/components/auth/auth-link"
import { LoginForm } from "@/components/auth/login-form"
import { authPath } from "@/lib/auth-paths"
import { parseEmailParam, parseNextParam, type SearchParams } from "@/lib/validations/search-params"

export const metadata: Metadata = { title: "Entrar" }

export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const next = parseNextParam(searchParams.next)
  const email = parseEmailParam(searchParams.email)

  return (
    <AuthCard
      title="Entrar"
      description="Acesse sua conta para continuar vendendo."
      footer={
        <p>
          Ainda não tem conta?{" "}
          <AuthLink href={authPath("/signup", { next, email })}>Criar conta grátis</AuthLink>
        </p>
      }
    >
      <LoginForm next={next} defaultEmail={email} />
    </AuthCard>
  )
}
