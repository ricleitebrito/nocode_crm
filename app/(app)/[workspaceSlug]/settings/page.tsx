import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { plans } from "@/lib/config/plans"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"
import { formatDate } from "@/lib/utils"

export const metadata: Metadata = { title: "Configurações" }

const roleLabels = { admin: "Administrador", member: "Membro" } as const

export default async function SettingsPage({ params }: { params: { workspaceSlug: string } }) {
  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, params.workspaceSlug)
  if (!workspace) notFound()

  const details = [
    { label: "Nome", value: workspace.name },
    { label: "Endereço", value: `/${workspace.slug}` },
    { label: "Seu papel", value: roleLabels[workspace.role] },
    { label: "Criado em", value: formatDate(workspace.created_at) },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Configurações" description="Workspace, membros e plano." />
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            Workspace
            <Badge
              variant={workspace.plan === "pro" ? "default" : "secondary"}
              className="rounded-full"
            >
              Plano {plans[workspace.plan].name}
            </Badge>
          </CardTitle>
          <CardDescription>Informações gerais do seu workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            {details.map(({ label, value }) => (
              <div key={label} className="space-y-1">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="text-sm font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}
