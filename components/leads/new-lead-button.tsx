"use client"

import { Plus } from "lucide-react"
import { useState } from "react"

import { LeadFormDialog } from "@/components/leads/lead-form-dialog"
import { Button, type ButtonProps } from "@/components/ui/button"
import type { MemberWithProfile } from "@/types/domain"

type NewLeadButtonProps = Pick<ButtonProps, "variant" | "size" | "className"> & {
  workspaceSlug: string
  members: MemberWithProfile[]
  currentUserId: string
  label?: string
}

export function NewLeadButton({
  workspaceSlug,
  members,
  currentUserId,
  label = "Novo lead",
  ...buttonProps
}: NewLeadButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button {...buttonProps} onClick={() => setOpen(true)}>
        <Plus />
        {label}
      </Button>
      <LeadFormDialog
        workspaceSlug={workspaceSlug}
        members={members}
        defaultOwnerId={members.some((m) => m.id === currentUserId) ? currentUserId : null}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  )
}
