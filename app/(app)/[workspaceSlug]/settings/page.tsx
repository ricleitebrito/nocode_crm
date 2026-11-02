import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { AdminOnlyNotice } from "@/components/settings/admin-only-notice"
import { WorkspaceSettingsForm } from "@/components/settings/workspace-settings-form"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { plans } from "@/lib/config/plans"
import { roleLabels } from "@/lib/config/roles"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"
import { formatDate } from "@/lib/utils"

export const metadata: Metadata = { title: "Configurações" }

export default async function SettingsPage({ params }: { params: { workspaceSlug: string } }) {
  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, params.workspaceSlug)
  if (!workspace) notFound()

  const isAdmin = workspace.role === "admin"
  const details = [
    { label: "Plano", value: plans[workspace.plan].name },
    { label: "Seu papel", value: roleLabels[workspace.role] },
    { label: "Criado em", value: formatDate(workspace.created_at) },
  ]

  return (
    <div className="grid max-w-4xl gap-6 lg:grid-cols-3">
      <Card className="shadow-sm lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-lg">Dados do workspace</CardTitle>
          <CardDescription>Nome exibido para o time e endereço usado nos links.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isAdmin && (
            <AdminOnlyNotice>Apenas administradores podem alterar estes dados.</AdminOnlyNotice>
          )}
          {/* `key`: remonta o formulário com os valores salvos após trocar o slug. */}
          <WorkspaceSettingsForm
            key={workspace.slug}
            workspace={{ name: workspace.name, slug: workspace.slug }}
            canEdit={isAdmin}
          />
        </CardContent>
      </Card>

      <Card className="h-fit shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            Resumo
            <Badge
              variant={workspace.plan === "pro" ? "default" : "secondary"}
              className="rounded-full"
            >
              {plans[workspace.plan].name}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="space-y-3">
            {details.map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4 text-sm">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}
