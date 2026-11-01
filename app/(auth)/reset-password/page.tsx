import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/auth-card"
import { ResetPasswordForm } from "@/components/auth/reset-password-form"

export const metadata: Metadata = { title: "Nova senha" }

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Crie uma nova senha"
      description="Escolha uma senha que você não usa em outros sites."
    >
      <ResetPasswordForm />
    </AuthCard>
  )
}
