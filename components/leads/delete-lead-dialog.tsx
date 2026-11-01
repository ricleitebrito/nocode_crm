"use client"

import { Loader2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { deleteLead } from "@/actions/leads"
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

type DeleteLeadDialogProps = {
  workspaceSlug: string
  lead: { id: string; name: string }
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Chamado após excluir (ex.: voltar para a listagem a partir do detalhe). */
  onDeleted?: () => void
}

export function DeleteLeadDialog({
  workspaceSlug,
  lead,
  open,
  onOpenChange,
  onDeleted,
}: DeleteLeadDialogProps) {
  const [pending, setPending] = useState(false)

  async function handleDelete() {
    setPending(true)
    try {
      const result = await deleteLead(workspaceSlug, lead.id)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(`Lead "${lead.name}" excluído.`)
      onOpenChange(false)
      onDeleted?.()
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
          <AlertDialogTitle>Excluir lead?</AlertDialogTitle>
          <AlertDialogDescription>
            <strong className="font-medium text-foreground">{lead.name}</strong> será excluído
            permanentemente, junto com o histórico de atividades e os negócios dele. Essa ação não
            pode ser desfeita.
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
            {pending ? "Excluindo…" : "Excluir lead"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
