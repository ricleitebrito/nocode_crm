"use client"

import { Pencil, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { DeleteLeadDialog } from "@/components/leads/delete-lead-dialog"
import { LeadFormDialog } from "@/components/leads/lead-form-dialog"
import { Button } from "@/components/ui/button"
import type { LeadWithOwner, MemberWithProfile } from "@/types/domain"

type LeadDetailActionsProps = {
  workspaceSlug: string
  lead: LeadWithOwner
  members: MemberWithProfile[]
}

export function LeadDetailActions({ workspaceSlug, lead, members }: LeadDetailActionsProps) {
  const router = useRouter()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  return (
    <>
      <Button variant="outline" onClick={() => setEditOpen(true)}>
        <Pencil />
        Editar
      </Button>
      <Button
        variant="outline"
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => setDeleteOpen(true)}
      >
        <Trash2 />
        Excluir
      </Button>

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
        onDeleted={() => router.replace(`/${workspaceSlug}/leads`)}
      />
    </>
  )
}
