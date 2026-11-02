"use client"

import { Loader2, UserMinus } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { removeMember, updateMemberRole } from "@/actions/members"
import { UserAvatar } from "@/components/shared/user-avatar"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { roleLabels } from "@/lib/config/roles"
import { NETWORK_ERROR_MESSAGE } from "@/lib/forms"
import { formatDate } from "@/lib/utils"
import { MEMBER_ROLE_KEYS, memberRoleSchema } from "@/lib/validations/member"
import type { WorkspaceMemberDetails } from "@/types/domain"

type MembersTableProps = {
  workspaceSlug: string
  members: WorkspaceMemberDetails[]
  currentUserId: string
  isAdmin: boolean
}

export function MembersTable({
  workspaceSlug,
  members,
  currentUserId,
  isAdmin,
}: MembersTableProps) {
  const [pendingRoleFor, setPendingRoleFor] = useState<string | null>(null)
  const [removing, setRemoving] = useState<WorkspaceMemberDetails | null>(null)
  const [removePending, setRemovePending] = useState(false)

  async function handleRoleChange(member: WorkspaceMemberDetails, value: string) {
    const role = memberRoleSchema.safeParse(value)
    if (!role.success || role.data === member.role) return
    setPendingRoleFor(member.id)
    try {
      const result = await updateMemberRole(workspaceSlug, member.id, role.data)
      if (!result.ok) toast.error(result.error)
      else toast.success(`${member.full_name} agora é ${roleLabels[role.data].toLowerCase()}.`)
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    } finally {
      setPendingRoleFor(null)
    }
  }

  async function handleRemove() {
    if (!removing) return
    setRemovePending(true)
    try {
      const result = await removeMember(workspaceSlug, removing.id)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(`${removing.full_name} foi removido do workspace.`)
      setRemoving(null)
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    } finally {
      setRemovePending(false)
    }
  }

  return (
    <>
      <ul className="divide-y">
        {members.map((member) => {
          const isSelf = member.id === currentUserId
          const canManage = isAdmin && !isSelf
          return (
            <li key={member.id} className="flex flex-wrap items-center gap-3 py-3 sm:flex-nowrap">
              <UserAvatar user={member} className="size-9" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {member.full_name}
                  {isSelf && <span className="font-normal text-muted-foreground"> (você)</span>}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {member.email}
                  <span className="hidden sm:inline"> · desde {formatDate(member.joined_at)}</span>
                </p>
              </div>
              <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                {canManage ? (
                  <Select
                    value={member.role}
                    onValueChange={(value) => handleRoleChange(member, value)}
                    disabled={pendingRoleFor === member.id}
                  >
                    <SelectTrigger className="h-8 w-40" aria-label={`Papel de ${member.full_name}`}>
                      {pendingRoleFor === member.id && (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden />
                      )}
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MEMBER_ROLE_KEYS.map((role) => (
                        <SelectItem key={role} value={role}>
                          {roleLabels[role]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge
                    variant={member.role === "admin" ? "default" : "secondary"}
                    className="rounded-full"
                  >
                    {roleLabels[member.role]}
                  </Badge>
                )}
                {canManage && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    aria-label={`Remover ${member.full_name}`}
                    onClick={() => setRemoving(member)}
                  >
                    <UserMinus />
                  </Button>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      <AlertDialog
        open={removing !== null}
        onOpenChange={(open) => !open && !removePending && setRemoving(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover membro?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong className="font-medium text-foreground">{removing?.full_name}</strong> perderá
              o acesso a este workspace. Os leads e negócios sob responsabilidade dessa pessoa
              ficarão sem responsável; as atividades registradas continuam no histórico.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removePending}>Cancelar</AlertDialogCancel>
            <Button variant="destructive" onClick={handleRemove} disabled={removePending}>
              {removePending && <Loader2 className="animate-spin" aria-hidden />}
              Remover membro
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
