"use client"

import { Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { deleteDeal } from "@/actions/deals"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { NETWORK_ERROR_MESSAGE } from "@/lib/forms"

type DeleteDealDialogProps = {
  workspaceSlug: string
  deal: { id: string; title: string } | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteDealDialog({
  workspaceSlug,
  deal,
  open,
  onOpenChange,
}: DeleteDealDialogProps) {
  const [pending, setPending] = useState(false)

  async function handleDelete() {
    if (!deal) return
    setPending(true)
    try {
      const result = await deleteDeal(workspaceSlug, deal.id)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(`Negócio "${deal.title}" excluído.`)
      onOpenChange(false)
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    } finally {
      setPending(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir negócio?</AlertDialogTitle>
          <AlertDialogDescription>
            <strong className="font-medium text-foreground">{deal?.title}</strong> será removido do
            pipeline. O lead e as atividades dele continuam cadastrados. Essa ação não pode ser
            desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancelar</AlertDialogCancel>
          {/* Botão comum (não AlertDialogAction) para o dialog só fechar após a exclusão. */}
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={pending}
            aria-busy={pending}
          >
            {pending && <Loader2 className="animate-spin" aria-hidden />}
            {pending ? "Excluindo…" : "Excluir negócio"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
