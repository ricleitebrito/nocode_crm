import { PageHeader } from "@/components/layout/page-header"
import { SettingsNav } from "@/components/settings/settings-nav"

export default function SettingsLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: { workspaceSlug: string }
}) {
  return (
    <div className="space-y-6">
      <PageHeader title="Configurações" description="Workspace, membros e plano." />
      <SettingsNav workspaceSlug={params.workspaceSlug} />
      {children}
    </div>
  )
}
