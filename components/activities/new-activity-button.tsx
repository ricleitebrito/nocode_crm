"use client"

import { Plus } from "lucide-react"
import { useState } from "react"

import { ActivityFormDialog } from "@/components/activities/activity-form-dialog"
import { Button, type ButtonProps } from "@/components/ui/button"

type NewActivityButtonProps = Pick<ButtonProps, "variant" | "size" | "className"> & {
  workspaceSlug: string
  leadId: string
  label?: string
}

export function NewActivityButton({
  workspaceSlug,
  leadId,
  label = "Registrar atividade",
  ...buttonProps
}: NewActivityButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button {...buttonProps} onClick={() => setOpen(true)}>
        <Plus />
        {label}
      </Button>
      <ActivityFormDialog
        workspaceSlug={workspaceSlug}
        leadId={leadId}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  )
}
