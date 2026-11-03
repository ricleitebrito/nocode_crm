"use client"

import { Copy, Mail, MoreHorizontal, RefreshCw, X } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { resendInvitation, revokeInvitation } from "@/actions/members"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { siteConfig } from "@/lib/config/site"
import { roleLabels } from "@/lib/config/roles"
import { NETWORK_ERROR_MESSAGE } from "@/lib/forms"
import { cn, formatDate } from "@/lib/utils"
import type { ActionResult } from "@/types/actions"
import type { PendingInvitation } from "@/types/domain"

type PendingInvitationsProps = {
  workspaceSlug: string
  invitations: PendingInvitation[]
  isAdmin: boolean
}

export function PendingInvitations({
  workspaceSlug,
  invitations,
  isAdmin,
}: PendingInvitationsProps) {
  const [busyId, setBusyId] = useState<string | null>(null)

  async function run(
    invitation: PendingInvitation,
    action: (
      workspaceSlug: string,
      invitationId: string,
    ) => Promise<ActionResult<{ emailSent: boolean } | undefined>>,
    successMessage: string,
  ) {
    setBusyId(invitation.id)
    try {
      const result = await action(workspaceSlug, invitation.id)
      if (!result.ok) toast.error(result.error)
      else if (result.data?.emailSent === false) {
        toast.warning("Link renovado, mas o e-mail não foi enviado.", {
          description: "Use “Copiar link” e envie o convite por outro canal.",
        })
      } else toast.success(successMessage)
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    } finally {
      setBusyId(null)
    }
  }

  async function copyLink(invitation: PendingInvitation) {
    try {
      await navigator.clipboard.writeText(`${siteConfig.url}/invite/${invitation.token}`)
      toast.success("Link do convite copiado.")
    } catch {
      toast.error("Não foi possível copiar o link.")
    }
  }

  if (invitations.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">Nenhum convite pendente.</p>
    )
  }

  return (
    <ul className="divide-y">
      {invitations.map((invitation) => {
        const expired = invitation.status === "expired"
        return (
          <li
            key={invitation.id}
            className={cn("flex items-center gap-3 py-3", busyId === invitation.id && "opacity-60")}
            aria-busy={busyId === invitation.id}
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
              <Mail className="size-4 text-muted-foreground" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{invitation.email}</p>
              <p className="text-xs text-muted-foreground">
                {roleLabels[invitation.role]} · {expired ? "expirou" : "expira"} em{" "}
                {formatDate(invitation.expires_at)}
              </p>
            </div>
            {expired && (
              <Badge variant="outline" className="rounded-full text-muted-foreground">
                Expirado
              </Badge>
            )}
            {isAdmin && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label={`Ações do convite para ${invitation.email}`}
                    disabled={busyId === invitation.id}
                  >
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {!expired && (
                    <DropdownMenuItem onSelect={() => copyLink(invitation)}>
                      <Copy />
                      Copiar link
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onSelect={() =>
                      run(
                        invitation,
                        resendInvitation,
                        `Convite reenviado para ${invitation.email}.`,
                      )
                    }
                  >
                    <RefreshCw />
                    {expired ? "Renovar convite" : "Reenviar convite"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onSelect={() => run(invitation, revokeInvitation, "Convite cancelado.")}
                  >
                    <X />
                    Cancelar convite
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </li>
        )
      })}
    </ul>
  )
}
