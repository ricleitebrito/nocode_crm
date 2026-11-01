"use client"

import { Loader2, Trash2 } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { deleteActivity } from "@/actions/activities"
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

type DeleteActivityButtonProps = {
  workspaceSlug: string
  activityId: string
  /** Descrição curta para o rótulo acessível (ex.: "Ligação de 30/10/2026 14:00"). */
  summary: string
}

export function DeleteActivityButton({
  workspaceSlug,
  activityId,
  summary,
}: DeleteActivityButtonProps) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)

  async function handleDelete() {
    setPending(true)
    try {
      const result = await deleteActivity(workspaceSlug, activityId)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success("Atividade excluída.")
      setOpen(false)
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="size-7 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        onClick={() => setOpen(true)}
        aria-label={`Excluir atividade: ${summary}`}
      >
        <Trash2 />
      </Button>
      <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir atividade?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong className="font-medium text-foreground">{summary}</strong> será removida do
              histórico do lead. Essa ação não pode ser desfeita.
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
              {pending ? "Excluindo…" : "Excluir atividade"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
