import { CircleAlert } from "lucide-react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthCard } from "@/components/auth/auth-card"
import { AuthLink } from "@/components/auth/auth-link"
import { LoginForm } from "@/components/auth/login-form"
import { authPath } from "@/lib/auth-paths"
import { getOptionalUser } from "@/lib/data/users"
import { getPostLoginPath } from "@/lib/data/workspaces"
import {
  firstParam,
  parseEmailParam,
  parseNextParam,
  type SearchParams,
} from "@/lib/validations/search-params"

export const metadata: Metadata = { title: "Entrar" }

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const next = parseNextParam(searchParams.next)
  const email = parseEmailParam(searchParams.email)
  const linkError = firstParam(searchParams.error) === "link"

  const user = await getOptionalUser()
  if (user) redirect(next ?? (await getPostLoginPath(user.id)))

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
      {linkError && (
        <p
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>O link é inválido ou expirou. Entre com sua senha ou peça um novo link.</span>
        </p>
      )}
      <LoginForm next={next} defaultEmail={email} />
    </AuthCard>
  )
}
