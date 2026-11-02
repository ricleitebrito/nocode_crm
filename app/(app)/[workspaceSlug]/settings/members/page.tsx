import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { LimitBanner } from "@/components/billing/limit-banner"
import { AdminOnlyNotice } from "@/components/settings/admin-only-notice"
import { InviteMemberButton } from "@/components/settings/invite-member-dialog"
import { MembersTable } from "@/components/settings/members-table"
import { PendingInvitations } from "@/components/settings/pending-invitations"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { isWithinLimit, plans } from "@/lib/config/plans"
import { getWorkspaceUsage } from "@/lib/data/billing"
import { getPendingInvitations } from "@/lib/data/invitations"
import { getWorkspaceMemberDetails } from "@/lib/data/members"
import { getCurrentUser } from "@/lib/data/users"
import { getWorkspaceBySlug } from "@/lib/data/workspaces"

export const metadata: Metadata = { title: "Membros" }

export default async function MembersPage({ params }: { params: { workspaceSlug: string } }) {
  const user = await getCurrentUser()
  const workspace = await getWorkspaceBySlug(user.id, params.workspaceSlug)
  if (!workspace) notFound()

  const [members, invitations, usage] = await Promise.all([
    getWorkspaceMemberDetails(workspace.id),
    getPendingInvitations(workspace.id),
    getWorkspaceUsage(workspace.id),
  ])

  const isAdmin = workspace.role === "admin"
  const plan = plans[workspace.plan]
  const seatsUsed = usage.members + usage.pendingInvitations
  const canInvite = isWithinLimit(plan.limits.members, seatsUsed)

  return (
    <div className="max-w-4xl space-y-6">
      <LimitBanner
        resource="members"
        used={seatsUsed}
        limit={plan.limits.members}
        planName={plan.name}
        workspaceSlug={workspace.slug}
        isAdmin={isAdmin}
      />

      <Card className="shadow-sm">
        <CardHeader className="flex-col gap-4 space-y-0 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <CardTitle className="text-lg">Membros</CardTitle>
            <CardDescription>
              {members.length} {members.length === 1 ? "pessoa tem" : "pessoas têm"} acesso a este
              workspace.
            </CardDescription>
          </div>
          {isAdmin && <InviteMemberButton workspaceSlug={workspace.slug} disabled={!canInvite} />}
        </CardHeader>
        <CardContent className="space-y-4">
          {!isAdmin && (
            <AdminOnlyNotice>
              Apenas administradores podem convidar, alterar papéis e remover membros.
            </AdminOnlyNotice>
          )}
          <MembersTable
            workspaceSlug={workspace.slug}
            members={members}
            currentUserId={user.id}
            isAdmin={isAdmin}
          />
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Convites pendentes</CardTitle>
          <CardDescription>
            Convites ainda não aceitos. Convites válidos ocupam uma vaga de colaborador.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PendingInvitations
            workspaceSlug={workspace.slug}
            invitations={invitations}
            isAdmin={isAdmin}
          />
        </CardContent>
      </Card>
    </div>
  )
}
