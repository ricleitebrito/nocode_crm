import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/auth-card"
import { AuthLink } from "@/components/auth/auth-link"
import { SignupForm } from "@/components/auth/signup-form"
import { authPath } from "@/lib/auth-paths"
import { plans } from "@/lib/config/plans"
import { parseEmailParam, parseNextParam, type SearchParams } from "@/lib/validations/search-params"

export const metadata: Metadata = { title: "Criar conta" }

export default function SignupPage({ searchParams }: { searchParams: SearchParams }) {
  const next = parseNextParam(searchParams.next)
  const email = parseEmailParam(searchParams.email)

  return (
    <AuthCard
      title="Crie sua conta"
      description={`Comece grátis no plano ${plans.free.name}. Sem cartão de crédito.`}
      footer={
        <p>
          Já tem conta? <AuthLink href={authPath("/login", { next, email })}>Entrar</AuthLink>
        </p>
      }
    >
      <SignupForm next={next} defaultEmail={email} />
    </AuthCard>
  )
}
