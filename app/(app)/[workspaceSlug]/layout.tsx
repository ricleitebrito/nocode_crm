import { cookies } from "next/headers"
import { notFound } from "next/navigation"

import { AppShell } from "@/components/layout/app-shell"
import { SIDEBAR_COLLAPSED_COOKIE } from "@/components/layout/constants"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug, getWorkspacesForUser } from "@/lib/data/workspaces"

type WorkspaceLayoutProps = {
  children: React.ReactNode
  params: { workspaceSlug: string }
}

export default async function WorkspaceLayout({ children, params }: WorkspaceLayoutProps) {
  const user = await getCurrentUser()
  const [workspace, workspaces] = await Promise.all([
    getWorkspaceBySlug(user.id, params.workspaceSlug),
    getWorkspacesForUser(user.id),
  ])

  if (!workspace) notFound()

  const defaultCollapsed = cookies().get(SIDEBAR_COLLAPSED_COOKIE)?.value === "true"

  return (
    <AppShell
      workspace={workspace}
      workspaces={workspaces}
      user={user}
      defaultCollapsed={defaultCollapsed}
    >
      {children}
    </AppShell>
  )
}
