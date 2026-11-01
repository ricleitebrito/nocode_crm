"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { createDeal, updateDeal } from "@/actions/deals"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { pipelineStages, type PipelineStageKey } from "@/lib/config/pipeline"
import { applyActionError, NETWORK_ERROR_MESSAGE } from "@/lib/forms"
import { cn, formatCentsInput, parseCurrencyToCents } from "@/lib/utils"
import { dealFormSchema, type DealFormValues } from "@/lib/validations/deal"
import type { DealWithRelations, LeadSummary, MemberWithProfile } from "@/types/domain"

const NO_OWNER = "none"

type DealFormDialogProps = {
  workspaceSlug: string
  leads: LeadSummary[]
  members: MemberWithProfile[]
  /** Negócio a editar; ausente = cadastro. */
  deal?: DealWithRelations | null
  /** Etapa inicial no cadastro (ex.: "+" no cabeçalho de uma coluna). */
  defaultStage?: PipelineStageKey
  defaultOwnerId?: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function toFormValues(
  deal: DealWithRelations | null | undefined,
  defaultStage: PipelineStageKey,
  defaultOwnerId: string | null,
): DealFormValues {
  return {
    title: deal?.title ?? "",
    value: deal ? formatCentsInput(deal.value_cents) : "",
    leadId: deal?.lead_id ?? "",
    stage: deal?.stage ?? defaultStage,
    ownerId: deal ? deal.owner_id : defaultOwnerId,
    dueDate: deal?.due_date ?? "",
  }
}

export function DealFormDialog({
  workspaceSlug,
  leads,
  members,
  deal,
  defaultStage = "new_lead",
  defaultOwnerId = null,
  open,
  onOpenChange,
}: DealFormDialogProps) {
  const isEditing = Boolean(deal)
  const form = useForm<DealFormValues>({
    resolver: zodResolver(dealFormSchema),
    defaultValues: toFormValues(deal, defaultStage, defaultOwnerId),
  })

  // Reabre sempre com os dados atuais do negócio (ou em branco no cadastro).
  useEffect(() => {
    if (open) form.reset(toFormValues(deal, defaultStage, defaultOwnerId))
  }, [open, deal, defaultStage, defaultOwnerId, form])

  async function onSubmit(values: DealFormValues) {
    try {
      const result = deal
        ? await updateDeal(workspaceSlug, deal.id, values)
        : await createDeal(workspaceSlug, values)
      if (!result.ok) return applyActionError(form, result)
      toast.success(deal ? "Negócio atualizado." : "Negócio criado.")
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
          <DialogTitle>{isEditing ? "Editar negócio" : "Novo negócio"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize valor, etapa, responsável e prazo do negócio."
              : "Registre uma oportunidade de venda ligada a um lead."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título *</FormLabel>
                  <FormControl>
                    <Input
                      autoComplete="off"
                      placeholder="Ex.: Plano anual — 10 usuários"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor (R$)</FormLabel>
                    <FormControl>
                      <Input
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="0,00"
                        className="tabular-nums"
                        {...field}
                        onBlur={() => {
                          const cents = parseCurrencyToCents(field.value)
                          if (cents !== null) field.onChange(formatCentsInput(cents))
                          field.onBlur()
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prazo</FormLabel>
                    <FormControl>
                      <Input type="date" className="tabular-nums" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="leadId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lead *</FormLabel>
                  <Select value={field.value || undefined} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className={cn(!field.value && "text-muted-foreground")}>
                        <SelectValue placeholder="Selecione o lead" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-72">
                      {leads.map((lead) => (
                        <SelectItem key={lead.id} value={lead.id}>
                          {lead.name}
                          {lead.company && (
                            <span className="text-muted-foreground"> · {lead.company}</span>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="stage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Etapa</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {pipelineStages.map((stage) => (
                          <SelectItem key={stage.key} value={stage.key}>
                            <span className="flex items-center gap-2">
                              <span
                                className={cn("size-2 rounded-full", stage.dotClassName)}
                                aria-hidden
                              />
                              {stage.label}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ownerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsável</FormLabel>
                    <Select
                      value={field.value ?? NO_OWNER}
                      onValueChange={(value) => field.onChange(value === NO_OWNER ? null : value)}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value={NO_OWNER}>Sem responsável</SelectItem>
                        {members.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.full_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
                {isEditing ? "Salvar alterações" : "Criar negócio"}
              </SubmitButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
