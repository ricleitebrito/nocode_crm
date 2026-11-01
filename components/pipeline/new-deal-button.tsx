"use client"

import { Plus } from "lucide-react"
import { useState } from "react"

import { DealFormDialog } from "@/components/pipeline/deal-form-dialog"
import { Button, type ButtonProps } from "@/components/ui/button"
import type { LeadSummary, MemberWithProfile } from "@/types/domain"

type NewDealButtonProps = Pick<ButtonProps, "variant" | "size" | "className"> & {
  workspaceSlug: string
  leads: LeadSummary[]
  members: MemberWithProfile[]
  currentUserId: string
  label?: string
}

export function NewDealButton({
  workspaceSlug,
  leads,
  members,
  currentUserId,
  label = "Novo negócio",
  ...buttonProps
}: NewDealButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button {...buttonProps} onClick={() => setOpen(true)}>
        <Plus />
        {label}
      </Button>
      <DealFormDialog
        workspaceSlug={workspaceSlug}
        leads={leads}
        members={members}
        defaultOwnerId={members.some((m) => m.id === currentUserId) ? currentUserId : null}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  )
}
