import { Building2 } from "lucide-react"
import type { Metadata } from "next"

import { AuthCard } from "@/components/auth/auth-card"
import { CreateWorkspaceForm } from "@/components/workspaces/create-workspace-form"

export const metadata: Metadata = { title: "Criar workspace" }

export default function OnboardingPage() {
  return (
    <AuthCard
      icon={Building2}
      title="Crie seu primeiro workspace"
      description="O workspace reúne os leads, o pipeline e o time da sua empresa. Você pode criar outros depois."
    >
      <CreateWorkspaceForm />
    </AuthCard>
  )
}
