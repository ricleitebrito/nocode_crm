"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { createActivity } from "@/actions/activities"
import { SubmitButton } from "@/components/shared/submit-button"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { activityTypes } from "@/lib/config/activities"
import { applyActionError, NETWORK_ERROR_MESSAGE } from "@/lib/forms"
import { cn, toDateTimeLocalValue } from "@/lib/utils"
import { activityFormSchema, type ActivityFormValues } from "@/lib/validations/activity"

type ActivityFormDialogProps = {
  workspaceSlug: string
  leadId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

function emptyValues(): ActivityFormValues {
  return { type: "call", description: "", occurredAt: toDateTimeLocalValue(new Date()) }
}

export function ActivityFormDialog({
  workspaceSlug,
  leadId,
  open,
  onOpenChange,
}: ActivityFormDialogProps) {
  const form = useForm<ActivityFormValues>({
    resolver: zodResolver(activityFormSchema),
    defaultValues: emptyValues(),
  })

  // Reabre sempre em branco, com a data/hora atual.
  useEffect(() => {
    if (open) form.reset(emptyValues())
  }, [open, form])

  async function onSubmit(values: ActivityFormValues) {
    try {
      const result = await createActivity(workspaceSlug, leadId, values)
      if (!result.ok) return applyActionError(form, result)
      toast.success("Atividade registrada.")
      onOpenChange(false)
    } catch {
      toast.error(NETWORK_ERROR_MESSAGE)
    }
  }

  const pending = form.formState.isSubmitting

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Registrar atividade</DialogTitle>
          <DialogDescription>
            Anote uma ligação, e-mail, reunião ou observação sobre este lead.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <fieldset className="space-y-2">
                    <legend className="text-sm font-medium">Tipo</legend>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {activityTypes.map(({ key, label, icon: Icon }) => {
                        const checked = field.value === key
                        return (
                          <label
                            key={key}
                            className={cn(
                              "flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors has-[:focus-visible]:ring-1 has-[:focus-visible]:ring-ring",
                              checked
                                ? "border-primary bg-primary/10 font-medium text-foreground"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground",
                            )}
                          >
                            <input
                              type="radio"
                              name={field.name}
                              value={key}
                              checked={checked}
                              onChange={() => field.onChange(key)}
                              onBlur={field.onBlur}
                              className="sr-only"
                            />
                            <Icon className="size-4" aria-hidden />
                            {label}
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição *</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={5}
                      placeholder="O que foi conversado, próximos passos…"
                      className="resize-y"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="occurredAt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data e hora</FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      max={toDateTimeLocalValue(new Date())}
                      className="w-full tabular-nums sm:w-56"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2 pt-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={pending}
              >
                Cancelar
              </Button>
              <SubmitButton pending={pending} pendingLabel="Salvando…">
                Registrar atividade
              </SubmitButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
