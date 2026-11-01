import { ArrowLeft } from "lucide-react"
import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/auth-card"
import { AuthLink } from "@/components/auth/auth-link"
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"

export const metadata: Metadata = { title: "Recuperar senha" }

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Recuperar senha"
      description="Informe o e-mail da sua conta e enviaremos um link para criar uma nova senha."
      footer={
        <AuthLink href="/login" className="inline-flex items-center gap-1">
          <ArrowLeft className="size-4" aria-hidden />
          Voltar para o login
        </AuthLink>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  )
}
