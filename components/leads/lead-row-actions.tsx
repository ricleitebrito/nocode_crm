"use client"

import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { DeleteLeadDialog } from "@/components/leads/delete-lead-dialog"
import { LeadFormDialog } from "@/components/leads/lead-form-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { LeadWithOwner, MemberWithProfile } from "@/types/domain"

type LeadRowActionsProps = {
  workspaceSlug: string
  lead: LeadWithOwner
  members: MemberWithProfile[]
}

export function LeadRowActions({ workspaceSlug, lead, members }: LeadRowActionsProps) {
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={`Ações de ${lead.name}`}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link href={`/${workspaceSlug}/leads/${lead.id}`}>
              <Eye />
              Ver detalhes
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setEditOpen(true)}>
            <Pencil />
            Editar
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => setDeleteOpen(true)}
            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
          >
            <Trash2 />
            Excluir
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <LeadFormDialog
        workspaceSlug={workspaceSlug}
        members={members}
        lead={lead}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <DeleteLeadDialog
        workspaceSlug={workspaceSlug}
        lead={lead}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  )
}
